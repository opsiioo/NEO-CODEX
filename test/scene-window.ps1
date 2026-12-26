# Run in a fresh Windows PowerShell process. No Wallpaper Engine command
# is issued. Create just one unshown test window belonging to this process.
$ErrorActionPreference='Stop'
$env:NEO_WE_HEIGHT='1440'
$env:PRISM_WE_EXE=[Diagnostics.Process]::GetCurrentProcess().MainModule.FileName
Add-Type -Path (Join-Path $PSScriptRoot '..\src\daemon\wallpaper-engine\WindowsScene.cs') -ReferencedAssemblies System.Drawing
Add-Type -TypeDefinition @'
using System;
using System.Runtime.InteropServices;
public static class SceneTestWindow {
    [DllImport("user32.dll",CharSet=CharSet.Unicode,SetLastError=true)]
    public static extern IntPtr CreateWindowEx(int flags,string cls,string title,uint style,int x,int y,int w,int h,IntPtr parent,IntPtr menu,IntPtr app,IntPtr data);
    [DllImport("user32.dll")] public static extern bool DestroyWindow(IntPtr h);
    [DllImport("user32.dll")] public static extern bool SetWindowPos(IntPtr h,IntPtr after,int x,int y,int width,int height,int flags);
    [DllImport("user32.dll")] public static extern bool IsWindowVisible(IntPtr h);
    [DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow();
    [DllImport("user32.dll")] public static extern IntPtr MonitorFromWindow(IntPtr h,uint flags);
}
'@
$flags=[Reflection.BindingFlags]'Static,NonPublic'
function Invoke-SceneTestMethod([string]$name,[object[]]$values){
    [PrismScene].GetMethod($name,$flags).Invoke($null,$values)
}
$point=Invoke-SceneTestMethod 'BeyondDesktop' @(-1920,-1080,6400,2520)
if($point.X -le 4480 -or $point.Y -le 1440){throw 'Negative origin screen placement'}
$command=Invoke-SceneTestMethod 'OpenArgs' @('C:\test dir\project.json',$point)
if($command -notmatch ' -width 2560 -height 1440 '){throw 'Expected 1440p'}
$setting=[Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes('{"clock":false}'))
$action=Invoke-SceneTestMethod 'PropertyArgs' @($setting)
if($action -notmatch '^applyProperties -location (CodexPrismScene[a-f0-9]{32}) -properties RAW~\(\{"clock":false\}\)~END$'){throw 'Incorrect target'}
if(!$command.Contains(' -playInWindow '+$Matches[1]+' ')){throw 'Wrong popout'}
$bad=[Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes('{"text":")~END"}'))
if(Invoke-SceneTestMethod 'PropertyArgs' @($bad)){throw 'Delimiter accepted'}
if($command -notmatch ' -activate false -x \d+ -y \d+$'){throw 'Unexpected player options'}
$bmp=[Drawing.Bitmap]::new(1280,720)
try{
    if(!(Invoke-SceneTestMethod 'BlankStart' @($bmp))){throw 'Blank startup accepted'}
    $bmp.SetPixel(20,15,[Drawing.Color]::Blue)
    if(Invoke-SceneTestMethod 'BlankStart' @($bmp)){throw 'Non-black frame rejected'}
}finally{$bmp.Dispose()}
$title=[PrismScene].GetField('title',$flags).GetValue($null)
$zero=[IntPtr]::Zero
$h=[SceneTestWindow]::CreateWindowEx(0,'STATIC',$title,2147483648,30,30,1280,720,$zero,$zero,$zero,$zero)
if($h -eq $zero){throw 'Cannot create test window'}
try {
    $type=[PrismScene].GetNestedType('SceneOwner',[Reflection.BindingFlags]::NonPublic)
    $owner=[Activator]::CreateInstance($type,[object[]]@($h))
    try{
        $focus=[SceneTestWindow]::GetForegroundWindow()
        foreach($initial in @($true,$false)){
            if(!$initial -and ![SceneTestWindow]::SetWindowPos($h,$zero,50,50,0,0,0x15)){throw 'Reset failed'}
            if([SceneTestWindow]::MonitorFromWindow($h,0) -eq $zero){throw 'Test window not on display'}
            if(!$owner.Park($initial) -or [SceneTestWindow]::MonitorFromWindow($h,0) -ne $zero){throw 'Not parked'}
            if([SceneTestWindow]::IsWindowVisible($h) -or [SceneTestWindow]::GetForegroundWindow() -ne $focus){throw 'Focus or visibility changed'}
        }
        if(![SceneTestWindow]::DestroyWindow($h)){throw 'Cannot release test window'}
        $h=$zero
        if($owner.Park($false)){throw 'Stale handle was accepted'}
    }finally{$owner.Dispose()}
}finally{if($h -ne $zero){[void][SceneTestWindow]::DestroyWindow($h)}}
Write-Output 'PASS: virtual desktop, command, startup pixels, parking, reposition, focus, stale handle'
