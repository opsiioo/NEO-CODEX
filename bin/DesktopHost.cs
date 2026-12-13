// Small windowless entry point for the installed npm command. No chat UI.
using System;
using System.IO;
using System.Diagnostics;
using System.Text;
using System.Windows.Forms;
using System.Collections.Generic;
using Microsoft.Win32;

class DesktopHost {
    static readonly string Self = Application.ExecutablePath;
    static readonly string Dir = Path.GetDirectoryName(Self);
    static readonly string Home = Path.GetDirectoryName(Dir);
    static string FirstPath(string name) {
        foreach (Process process in Process.GetProcessesByName(name)) {
            using (process) { try { return process.MainModule.FileName; } catch {} }
        }
        return "";
    }
    static string StorePaths() {
        var paths = new List<string>();
        try {
            using (var root = Registry.CurrentUser.OpenSubKey(@"Software\Classes\Local Settings\Software\Microsoft\Windows\CurrentVersion\AppModel\Repository\Packages")) {
                if (root != null) foreach (var name in root.GetSubKeyNames()) {
                    if (!name.StartsWith("OpenAI.Codex_") || !name.EndsWith("__2p2nqsd0c76g0")) continue;
                    using (var pkg = root.OpenSubKey(name)) {
                        var location = pkg.GetValue("PackageRootFolder") as string;
                        if (!String.IsNullOrEmpty(location)) paths.Add(Path.Combine(location, "app"));
                    }
                }
            }
        } catch {}
        try {
            var exe = FirstPath("ChatGPT");
            if (exe.Length > 0) paths.Add(Path.GetDirectoryName(exe));
        } catch {}
        return String.Join("\n", paths);
    }
    static string Folder(Environment.SpecialFolder folder, string testRoot) {
        string dir = testRoot == null ? Environment.GetFolderPath(folder) : Path.Combine(testRoot, folder.ToString());
        if (String.IsNullOrEmpty(dir)) throw new IOException("无法定位桌面或开始菜单。");
        return dir;
    }
    static bool PointsTo(dynamic shell, string file, string target) {
        if (!File.Exists(file) || (File.GetAttributes(file) & FileAttributes.ReparsePoint) != 0) return false;
        dynamic lnk = shell.CreateShortcut(file);
        return String.Equals((string)lnk.TargetPath, target, StringComparison.OrdinalIgnoreCase)
            && String.IsNullOrEmpty((string)lnk.Arguments);
    }
    static void InspectLinks(string app, string testRoot) {
        dynamic shell = Activator.CreateInstance(Type.GetTypeFromProgID("WScript.Shell"));
        foreach (var folder in new [] { Environment.SpecialFolder.DesktopDirectory, Environment.SpecialFolder.Programs }) {
            string dir = Folder(folder, testRoot);
            string original = Path.Combine(dir, "ChatGPT.lnk");
            string skin = Path.Combine(dir, "ChatGPT · NEO-SKIN.lnk");
            string state = "absent";
            if (File.Exists(original)) {
                state = "other";
                try {
                    if (PointsTo(shell, original, app)) state = "official";
                    else if ((File.GetAttributes(original) & FileAttributes.ReparsePoint) == 0) {
                        dynamic link = shell.CreateShortcut(original);
                        if (String.IsNullOrEmpty((string)link.TargetPath) && String.IsNullOrEmpty((string)link.Arguments)) {
                            // A Store shortcut can point at a shell item rather than an executable.
                            dynamic explorer = Activator.CreateInstance(Type.GetTypeFromProgID("Shell.Application"));
                            dynamic item = explorer.NameSpace(dir).ParseName("ChatGPT.lnk");
                            if ((string)item.ExtendedProperty("System.AppUserModel.ID") == "OpenAI.Codex_2p2nqsd0c76g0!App")
                                state = "official";
                        }
                    }
                } catch { state = "other"; }
            }
            bool managed = false;
            try { managed = PointsTo(shell, skin, Self); } catch {}
            Console.WriteLine("{0}\t{1}\t{2}\t{3}",folder,state,managed ? "yes" : "no",dir);
        }
    }
    static void Links(bool remove, string icon, string testRoot) {
        dynamic shell = Activator.CreateInstance(Type.GetTypeFromProgID("WScript.Shell"));
        var files = new List<string>();
        foreach (var folder in new [] { Environment.SpecialFolder.DesktopDirectory, Environment.SpecialFolder.Programs }) {
            string dir = Folder(folder, testRoot);
            string file = Path.Combine(dir, "ChatGPT · NEO-SKIN.lnk");
            if (Directory.Exists(file)) throw new IOException("目标位置已存在同名文件夹。\n" + file);
            if (File.Exists(file)) {
                if (!PointsTo(shell, file, Self)) {
                    if (remove) continue;
                    throw new IOException("已有同名快捷方式，请先重命名它。\n" + file);
                }
            }
            files.Add(file);
        }
        foreach (string file in files) {
            if (remove) { if (File.Exists(file)) File.Delete(file); continue; }
            Directory.CreateDirectory(Path.GetDirectoryName(file));
            dynamic link = shell.CreateShortcut(file);
            link.TargetPath = Self;
            link.Arguments = "";
            link.WorkingDirectory = Dir;
            link.IconLocation = icon + ",0";
            link.Description = "ChatGPT / Codex  ·  NEO-SKIN  ·  右侧开关控制皮肤";
            link.Save();
            if (!File.Exists(file)) throw new IOException("未能写入快捷方式 " + file);
            Console.WriteLine(file);
        }
    }
    static int Start(bool check) {
        var config = File.ReadAllLines(Path.Combine(Dir,"entry.txt"));
        if (config.Length != 2 || !File.Exists(config[0]) || !File.Exists(config[1]))
            throw new IOException("找不到 Node.js 或 NEO-SKIN CLI，请重新运行 neo-skin.cmd install。");
        var info = new ProcessStartInfo(config[0], "\"" + config[1] + "\" start" + (check ? " --check" : ""));
        info.WorkingDirectory = Home;
        info.CreateNoWindow = true;
        info.UseShellExecute = false;
        info.RedirectStandardError = true;
        info.StandardErrorEncoding = Encoding.UTF8;
        info.EnvironmentVariables["NEO_SKIN_HOME"] = Home;
        info.EnvironmentVariables["NEO_STORE_PATHS"] = StorePaths();
        info.EnvironmentVariables["NEO_DESKTOP_HOST"] = Self;
        using (var proc = Process.Start(info)) {
            var message = proc.StandardError.ReadToEnd().Trim();
            proc.WaitForExit();
            if (proc.ExitCode != 0) throw new Exception(message.Length > 0 ? message : "NEO-SKIN CLI 启动失败。请运行 neo-skin.cmd doctor。");
        }
        return 0;
    }
    [STAThread]
    static int Main(string[] args) {
        try {
            if (args.Length == 0) return Start(false);
            Console.SetOut(new StreamWriter(Console.OpenStandardOutput(), new UTF8Encoding(false)) {AutoFlush=true});
            Console.SetError(new StreamWriter(Console.OpenStandardError(), new UTF8Encoding(false)) {AutoFlush=true});
            if (args[0] == "--check") return Start(true);
            if (args[0] == "--inspect") {
                InspectLinks(args[1], args.Length == 3 ? args[2] : null);
                return 0;
            }
            if (args[0] == "--links" || args[0] == "--unlink") {
                Links(args[0] == "--unlink", args[1], args.Length == 3 ? args[2] : null);
                return 0;
            }
            if (args[0] == "--wallpaper") {
                string exe = FirstPath("wallpaper64");
                Console.WriteLine(exe.Length > 0 ? exe : FirstPath("wallpaper32"));
                return 0;
            }
            return 2;
        } catch (Exception error) {
            if (args.Length == 0) MessageBox.Show(error.Message, "NEO-SKIN", MessageBoxButtons.OK, MessageBoxIcon.Warning);
            else Console.Error.WriteLine(error.Message);
            return 1;
        }
    }
}
