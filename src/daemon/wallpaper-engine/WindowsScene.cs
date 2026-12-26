// SPDX-License-Identifier: GPL-3.0-only
using System;
using System.Diagnostics;
using System.Drawing;
using System.Drawing.Imaging;
using System.IO;
using System.Runtime.InteropServices;
using System.Text;
using System.Threading;
using System.Collections.Concurrent;

public static class PrismScene {
    [DllImport("user32.dll", CharSet=CharSet.Unicode)]
    static extern IntPtr FindWindow(string cls,string caption);
    [DllImport("user32.dll")] static extern uint GetWindowThreadProcessId(IntPtr hwnd,out int pid);
    [DllImport("user32.dll")] static extern bool PrintWindow(IntPtr hwnd, IntPtr dc, uint flags);
    [DllImport("user32.dll")] static extern bool SetWindowPos(IntPtr hwnd,IntPtr after,int x,int y,int w,int h,uint flags);
    [DllImport("user32.dll")] static extern IntPtr SetThreadDpiAwarenessContext(IntPtr ctx);
    [DllImport("user32.dll")] static extern int GetSystemMetrics(int index);
    [StructLayout(LayoutKind.Sequential)]
    struct Rect { public int Left, Top, Right, Bottom; }
    [DllImport("user32.dll")] static extern bool GetWindowRect(IntPtr hwnd,out Rect bounds);

    // Place the dedicated player beyond the entire virtual desktop, including
    // screens to the left of the primary. Avoid negative CLI arguments.
    const int Margin=512;
    static readonly int Height=ReadHeight();
    static readonly int Width=Height*16/9;
    static int ReadHeight(){
        string h=Environment.GetEnvironmentVariable("NEO_WE_HEIGHT");
        return h=="1440"?1440:h=="1080"?1080:720;
    }
    static Point BeyondDesktop(int left,int top,int width,int height){
        return new Point(Math.Max(left+width,1280)+Margin,Math.Max(top+height,720)+Margin);
    }
    static Point ParkingPoint(){
        return BeyondDesktop(GetSystemMetrics(76),GetSystemMetrics(77),GetSystemMetrics(78),GetSystemMetrics(79));
    }
    static string OpenArgs(string project,Point p){
        return "openWallpaper -file \""+project+"\" -playInWindow "+title+
            " -width "+Width+" -height "+Height+" -borderless true -activate false -x "+p.X+" -y "+p.Y;
    }

    [DllImport("gdi32.dll")] static extern IntPtr CreateCompatibleDC(IntPtr dc);
    [DllImport("gdi32.dll")] static extern IntPtr SelectObject(IntPtr dc,IntPtr obj);
    [DllImport("gdi32.dll")] static extern bool DeleteObject(IntPtr obj);
    [DllImport("gdi32.dll")] static extern bool DeleteDC(IntPtr dc);
    [DllImport("gdi32.dll")] static extern bool GdiFlush();
    [DllImport("gdi32.dll")] static extern IntPtr CreateDIBSection(IntPtr dc,int[] info,uint usage,out IntPtr pixels,IntPtr section,uint offset);
    // Use one top-down DIB for both PrintWindow and the system JPEG encoder.
    sealed class Surface: IDisposable {
        public IntPtr DC=CreateCompatibleDC(IntPtr.Zero);
        public Bitmap Image;
        IntPtr bitmap,previous;
        public Surface(){
            IntPtr pixels;
            bitmap=CreateDIBSection(DC,new int[]{40,Width,-Height,(32<<16)|1,0,0,0,0,0,0},0,out pixels,IntPtr.Zero,0);
            if(bitmap==IntPtr.Zero)throw new InvalidOperationException();
            previous=SelectObject(DC,bitmap);
            Image=new Bitmap(Width,Height,Width*4,PixelFormat.Format32bppRgb,pixels);
        }
        public void Dispose(){
            Image.Dispose();SelectObject(DC,previous);DeleteObject(bitmap);DeleteDC(DC);
        }
    }
    static readonly string exe=Environment.GetEnvironmentVariable("PRISM_WE_EXE");
    static readonly string title="CodexPrismScene"+Guid.NewGuid().ToString("N");
    static volatile int rate=24;
    static volatile bool stop;
    static volatile string properties=Environment.GetEnvironmentVariable("NEO_WE_PROPERTIES");
    // Apply desktop settings only to the verified, uniquely named pop-out.
    // Do not modify a monitor or the desktop configuration file.
    static string PropertyArgs(string encoded){
        if(String.IsNullOrEmpty(encoded)||encoded.Length>65536)return null;
        var json=Encoding.UTF8.GetString(Convert.FromBase64String(encoded));
        if(json.Length>12000||!json.StartsWith("{")||!json.EndsWith("}")||
           json.IndexOf(")~END",StringComparison.OrdinalIgnoreCase)>=0||
           json.IndexOf("RAW~(",StringComparison.OrdinalIgnoreCase)>=0||
           json.IndexOfAny(new[]{'\r','\n','\0'})>=0)return null;
        return "applyProperties -location "+title+" -properties RAW~("+json+")~END";
    }
    static void SyncProperties(SceneOwner owner,string encoded){
        try{
            var args=PropertyArgs(encoded);
            if(args!=null && !stop && owner.Matches())using(Command(args)){}
        }catch{ /* Settings support varies between projects. Keep the picture. */ }
    }
    static bool Player(string path, bool allowWeb) {
        var dir=Path.GetDirectoryName(exe);
        return String.Equals(path,exe,StringComparison.OrdinalIgnoreCase) ||
            String.Equals(path,Path.Combine(dir,"wallpaper32.exe"),StringComparison.OrdinalIgnoreCase) ||
            (allowWeb && (String.Equals(path,Path.Combine(dir,"bin","webwallpaper64.exe"),StringComparison.OrdinalIgnoreCase) ||
                String.Equals(path,Path.Combine(dir,"bin","edgewallpaper64.exe"),StringComparison.OrdinalIgnoreCase)));
    }
    static bool Official(int pid,bool allowWeb=true) {
        try {
            using(var p=Process.GetProcessById(pid))
                return Player(p.MainModule.FileName,allowWeb);
        } catch { return false; }
    }
    static bool Running() {
        foreach(var name in new[]{"wallpaper64","wallpaper32"})
        foreach(var p in Process.GetProcessesByName(name))
            using(p) if(Official(p.Id,false))return true;
        return false;
    }
    static bool Valid(IntPtr h) {
        int pid;
        return h!=IntPtr.Zero && FindWindow(null,title)==h &&
            GetWindowThreadProcessId(h,out pid)!=0 && Official(pid);
    }
    // Pin the verified process for the lifetime of this capture. Do not
    // enumerate process modules on every frame or trust a reused PID.
    sealed class SceneOwner : IDisposable {
        readonly Process owner;
        readonly int pid;
        readonly IntPtr window;
        public SceneOwner(IntPtr h) {
            window=h;
            if(GetWindowThreadProcessId(h,out pid)==0)throw new InvalidOperationException();
            owner=Process.GetProcessById(pid);
            try {
                var handle=owner.Handle;
                if(!Player(owner.MainModule.FileName,true)||!Matches())
                    throw new InvalidOperationException();
            } catch {owner.Dispose();throw;}
        }
        public bool Matches() {
            int current;
            return GetWindowThreadProcessId(window,out current)!=0 && current==pid &&
                FindWindow(null,title)==window && !owner.HasExited;
        }
        public void Dispose(){owner.Dispose();}
        public bool Park(bool initial){
            if(!Matches())return false;
            Point target=ParkingPoint();
            Rect bounds;
            if(!initial && GetWindowRect(window,out bounds) &&
               (bounds.Left>=target.X-Margin || bounds.Top>=target.Y-Margin))return true;
            const uint NoSize=1,NoActivate=0x10,NoOwnerZOrder=0x200;
            // Do not minimize or hide the surface: the engine may stop rendering.
            if(!Matches() || !SetWindowPos(window,new IntPtr(1),target.X,target.Y,0,0,
                                          NoSize|NoActivate|NoOwnerZOrder))return false;
            return GetWindowRect(window,out bounds) &&
                (bounds.Left>=target.X-Margin || bounds.Top>=target.Y-Margin);
        }
    }
    static Process Command(string args) {
        var info=new ProcessStartInfo(exe,"-control "+args);
        info.WorkingDirectory=Path.GetDirectoryName(exe);
        info.UseShellExecute=false; info.CreateNoWindow=true;
        return Process.Start(info);
    }
    static IntPtr Open(string project) {
        // The command process can outlive window creation. Do not wait for
        // it to exit before taking the new render surface off the desktop.
        using(var launcher=Command(OpenArgs(project,ParkingPoint()))){
            var timer=Stopwatch.StartNew();
            while(!stop && timer.ElapsedMilliseconds<18000){
                var h=FindWindow(null,title);
                if(Valid(h))return h;
                Thread.Sleep(timer.ElapsedMilliseconds<3000?6:25);
            }
        }
        return IntPtr.Zero;
    }
    static void ClosePlayer(){
        // A fast switch can cancel while the engine is still opening a project.
        // Keep closing this request's unique location, never the desktop.
        var timer=Stopwatch.StartNew();
        bool found=Valid(FindWindow(null,title));
        for(int attempt=0;attempt<3 && Running();attempt++){
            using(var closer=Command("closeWallpaper -location "+title)){
                closer.WaitForExit(450);
            }
            Thread.Sleep(100);
            if(Valid(FindWindow(null,title))){found=true;continue;}
            if(found || timer.ElapsedMilliseconds>1800)return;
            Thread.Sleep(200);
        }
    }
    static bool BlankStart(Bitmap frame){
        for(int y=15;y<frame.Height;y+=30)
            for(int x=20;x<frame.Width;x+=40){
                Color c=frame.GetPixel(x,y);
                if(c.R>2||c.G>2||c.B>2)return false;
            }
        return true;
    }
    static void Control(){
        try {
            string line;
            while((line=Console.ReadLine())!=null){
                if(line.StartsWith("props:",StringComparison.Ordinal)){
                    properties=line.Substring(6);
                    continue;
                }
                int n;
                if(!int.TryParse(line,out n))break;
                rate=Math.Max(0,Math.Min(24,n));
            }
        } finally { stop=true; }
    }
    public static void Capture(){
        if(!Running())return;
        string project=Environment.GetEnvironmentVariable("PRISM_WE_PROJECT");
        if(!File.Exists(project)||project.Contains("\""))return;
        SetThreadDpiAwarenessContext(new IntPtr(-4));
        var control=new Thread(Control);control.IsBackground=true;control.Start();
        try{
            var h=Open(project);
            if(stop||!Valid(h))return;
            using(var owner=new SceneOwner(h)){
                if(!owner.Park(true))return;
                StreamFrames(h,owner);
            }
        }finally{ClosePlayer();}
    }
    static void StreamFrames(IntPtr h,SceneOwner owner){
            var codec=Array.Find(ImageCodecInfo.GetImageEncoders(),c=>c.FormatID==ImageFormat.Jpeg.Guid);
            using(var first=new Surface())
            using(var second=new Surface())
            using(var free=new BlockingCollection<Surface>(2))
            using(var filled=new BlockingCollection<Surface>(2))
            using(var settings=new EncoderParameters(1))
            using(var data=new MemoryStream(256*1024))
            using(var output=new BinaryWriter(Console.OpenStandardOutput())){
                settings.Param[0]=new EncoderParameter(System.Drawing.Imaging.Encoder.Quality,Height==720?88L:93L);
                free.Add(first);free.Add(second);
                var encoder=new Thread(delegate(){
                    try{
                        foreach(var surface in filled.GetConsumingEnumerable()){
                            try{
                                data.SetLength(0);surface.Image.Save(data,codec,settings);
                                output.Write((int)data.Length);output.Write(data.GetBuffer(),0,(int)data.Length);
                                output.Flush();
                            } finally { free.Add(surface); }
                        }
                    }catch{stop=true;}
                });
                encoder.IsBackground=true;
                encoder.Start();
                try{
                    var clock=Stopwatch.StartNew(); double next=0;
                    bool waitingForPicture=true, confirmed=false;
                    string lastProperties=null;
                    while(!stop){
                        // Engine and Windows may reposition the player after
                        // device initialization or a display/DPI change.
                        if(!owner.Park(false))break;
                        var latest=properties;
                        if(!String.IsNullOrEmpty(latest) && (lastProperties!=latest ||
                            (!confirmed && !waitingForPicture && clock.ElapsedMilliseconds>=1800))){
                            confirmed=lastProperties==latest;
                            lastProperties=latest;
                            SyncProperties(owner,latest);
                        }
                        int fps=rate;
                        if(fps==0){Thread.Sleep(80);next=clock.Elapsed.TotalMilliseconds;continue;}
                        double delay=next-clock.Elapsed.TotalMilliseconds;
                        if(delay>1)Thread.Sleep((int)delay);
                        Surface surface;
                        if(stop||!owner.Matches())break;
                        if(!free.TryTake(out surface,100))continue;
                        if(!PrintWindow(h,surface.DC,2)){
                            free.Add(surface);
                            if(!waitingForPicture || clock.ElapsedMilliseconds>5000)break;
                            Thread.Sleep(15);
                            continue;
                        }
                        GdiFlush();
                        if(waitingForPicture && BlankStart(surface.Image)){
                            free.Add(surface);
                        }else{
                            waitingForPicture=false;
                            filled.Add(surface);
                        }
                        next=Math.Max(next+1000.0/fps,clock.Elapsed.TotalMilliseconds);
                    }
                }finally{filled.CompleteAdding();encoder.Join();}
            }
    }
    public static void Thumbnails(){
        string line;
        while((line=Console.ReadLine())!=null){
            try{
                string path=Encoding.UTF8.GetString(Convert.FromBase64String(line));
                using(var img=Image.FromFile(path))
                using(var bmp=new Bitmap(192,108))
                using(var g=Graphics.FromImage(bmp))
                using(var ms=new MemoryStream()){
                    float scale=Math.Max(192f/img.Width,108f/img.Height);
                    float w=img.Width*scale,h=img.Height*scale;
                    g.DrawImage(img,(192-w)/2,(108-h)/2,w,h);
                    bmp.Save(ms,ImageFormat.Jpeg);
                    Console.WriteLine(Convert.ToBase64String(ms.GetBuffer(),0,(int)ms.Length));
                }
            }catch{Console.WriteLine("");}
        }
    }
}
