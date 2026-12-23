using System;
using System.Collections;
using System.Collections.Generic;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.Net;
using System.Net.Sockets;
using System.Security.Cryptography;
using System.Runtime.InteropServices;
using System.Threading.Tasks;
using System.Windows.Forms;
using System.Web.Script.Serialization;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

class Nexus : Form
{
    const string model = "Qwen3.5-2B-Q4_K_M.gguf";
    const string digest = "aaf42c8b7c3cab2bf3d69c355048d4a0ee9973d48f16c731c0520ee914699223";
    const string repo = "https://huggingface.co/unsloth/Qwen3.5-2B-GGUF/resolve/main/";
    readonly string root = AppDomain.CurrentDomain.BaseDirectory;
    readonly WebView2 shell = new WebView2(), guest = new WebView2();
    readonly JavaScriptSerializer json = new JavaScriptSerializer();
    readonly bool test;
    Process php, ai;
    string home;
    int token = -1;
    bool closing, fullscreen;
    Rectangle saved;
    FormWindowState oldState;
    [DllImport("user32.dll")] static extern bool SetProcessDPIAware();

    [STAThread]
    public static int Main(string[] args)
    {
        SetProcessDPIAware();
        Application.EnableVisualStyles();
        Application.SetCompatibleTextRenderingDefault(false);
        using (Nexus form = new Nexus(Array.IndexOf(args,"--test")>=0)) Application.Run(form);
        return Environment.ExitCode;
    }
    Nexus(bool verify)
    {
        test=verify;
        Text="Nexus OX  •  İstanbul 1999";
        BackColor=Color.FromArgb(29,25,19);
        StartPosition=FormStartPosition.CenterScreen;
        ClientSize=new Size(1180,730);
        MinimumSize=new Size(600,420);
        if(test){ ShowInTaskbar=false; Opacity=0; }
        else WindowState=FormWindowState.Maximized;
        shell.Dock=DockStyle.Fill;
        guest.Visible=false;
        Controls.Add(shell);
        Controls.Add(guest);
        guest.BringToFront();
        Shown+=async delegate {
            try { await StartSession(); }
            catch(Exception ex){ Fail(ex.ToString()); }
        };
        FormClosing+=delegate {
            closing=true;
            guest.Dispose();shell.Dispose();
            Stop(php);Stop(ai);
        };
    }
    string PathIn(string name){return Path.Combine(root,name);}
    static string Quote(string v){return "\""+v+"\"";}
    static void Stop(Process child)
    {
        if(child==null)return;
        try{ if(!child.HasExited)child.Kill(); }catch(InvalidOperationException){}
        child.Dispose();
    }
    Process Child(string name,string args,string dir)
    {
        ProcessStartInfo start = new ProcessStartInfo(PathIn(name),args);
        start.WorkingDirectory=dir;
        start.UseShellExecute=false;
        start.CreateNoWindow=true;
        start.WindowStyle=ProcessWindowStyle.Hidden;
        return Process.Start(start);
    }
    static int FreePort(int preferred)
    {
        var server=new TcpListener(IPAddress.Loopback,preferred);
        try{server.Start();return ((IPEndPoint)server.LocalEndpoint).Port;}
        catch(SocketException){if(preferred==0)throw;return FreePort(0);}
        finally{server.Stop();}
    }
    static bool ModelRunning(string tokenFile)
    {
        if(!File.Exists(tokenFile))return false;
        try{
            var check=(HttpWebRequest)WebRequest.Create("http://127.0.0.1:18742/v1/models");
            check.Proxy=null;
            check.AllowAutoRedirect=false;
            check.Headers["Authorization"]="Bearer "+File.ReadAllText(tokenFile).Trim();
            check.Timeout=1100;
            using(var reader=new StreamReader(check.GetResponse().GetResponseStream()))
                return reader.ReadToEnd().Contains("nexus-sohbet");
        }catch(WebException){return false;}
    }
    async Task StartAI()
    {
        var key=Path.Combine(Path.GetTempPath(),"nexus-ox-local-qwen6.token");
        if(await Task.Run(()=>ModelRunning(key)))return;
        if(FreePort(18742)!=18742)throw new IOException("18742 bağlantı noktası başka bir uygulama tarafından kullanılıyor.");
        var file=PathIn(@"ai\"+model);
        if(!File.Exists(file)){
            if(test)throw new IOException("Model bulunamadı.");
            if(MessageBox.Show("Sohbet için yerel yapay zekâ modeli indirilsin mi? (1,28 GB)\nİndirmeden hazır yanıtlarla devam edebilirsin.",
                "Nexus Sohbet",MessageBoxButtons.YesNo)!=DialogResult.Yes)return;
            ServicePointManager.SecurityProtocol=SecurityProtocolType.Tls12;
            using(var web=new WebClient()){
                web.DownloadProgressChanged+=(s,e)=>Text="Nexus OX • Model indiriliyor %"+e.ProgressPercentage;
                var tmp=file+".part";
                await web.DownloadFileTaskAsync(new Uri(repo+model+"?download=true"),tmp);
                using(var h=SHA256.Create())
                using(var stream=File.OpenRead(tmp)){
                    if(BitConverter.ToString(h.ComputeHash(stream)).Replace("-","").ToLowerInvariant()!=digest)
                        throw new IOException("Model dosyası doğrulanamadı.");
                }
                File.Move(tmp,file);
            }
            Text="Nexus OX  •  İstanbul 1999";
        }
        if(closing)return;
        var bytes=new byte[32];
        using(var random=RandomNumberGenerator.Create())random.GetBytes(bytes);
        File.WriteAllText(key,BitConverter.ToString(bytes).Replace("-","").ToLowerInvariant());
        ai=Child(@"ai\llama-server.exe","-m "+Quote(file)+" --host 127.0.0.1 --port 18742 --alias nexus-sohbet --api-key-file "+Quote(key)+
            " -t 5 -c 2048 -np 1 --no-webui --reasoning off --log-disable",PathIn("ai"));
    }
    async Task StartSession()
    {
        var webRoot=Path.GetFullPath(PathIn(@"..\nexus-ox"));
        if(!File.Exists(Path.Combine(webRoot,"index.php")))throw new IOException("nexus-ox klasörünü Windows klasörüyle yan yana tut.");
        int port=FreePort(18743);
        home="http://127.0.0.1:"+port+"/index.php?v=6&desktop=1";
        php=Child(@"runtime\php.exe","-n -S 127.0.0.1:"+port+" -t "+Quote(webRoot),webRoot);
        try{await StartAI();}
        catch(Exception e){if(test)throw;MessageBox.Show(e.Message+"\nHazır yanıtlar kullanılacak.","Nexus Sohbet");}
        if(closing)return;
        if(php.HasExited)throw new IOException("PHP başlatılamadı.");
        var profile=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"NexusOX",test?"Test":"Oyun");
        await shell.EnsureCoreWebView2Async(await CoreWebView2Environment.CreateAsync(null,Path.Combine(profile,"Masaustu")));
        await guest.EnsureCoreWebView2Async(await CoreWebView2Environment.CreateAsync(null,Path.Combine(profile,"Internet")));
        Configure();
        shell.CoreWebView2.Navigate(home);
        if(test)await Smoke();
    }
    static bool ValidWeb(string raw)
    {
        Uri u;
        return Uri.TryCreate(raw,UriKind.Absolute,out u) && (u.Scheme=="https"||u.Scheme=="http") && u.UserInfo=="" && !String.IsNullOrWhiteSpace(u.Host);
    }
    void Configure()
    {
        var app=shell.CoreWebView2;
        var browser=guest.CoreWebView2;
        app.Settings.AreHostObjectsAllowed=false;
        app.Settings.IsZoomControlEnabled=false;
        app.Settings.AreDevToolsEnabled=false;
        app.Settings.AreDefaultContextMenusEnabled=false;
        app.NavigationStarting+=(s,e)=>e.Cancel=e.Uri!=home;
        app.NewWindowRequested+=(s,e)=>e.Handled=true;
        app.WebMessageReceived+=OnMessage;
        app.ContainsFullScreenElementChanged+=(s,e)=>Full(app.ContainsFullScreenElement);
        browser.Settings.IsWebMessageEnabled=false;
        browser.Settings.AreHostObjectsAllowed=false;
        browser.Settings.AreDevToolsEnabled=false;
        browser.Settings.AreDefaultContextMenusEnabled=false;
        browser.Settings.AreDefaultScriptDialogsEnabled=false;
        browser.PermissionRequested+=(s,e)=>e.State=CoreWebView2PermissionState.Deny;
        browser.DownloadStarting+=(s,e)=>e.Cancel=true;
        browser.NavigationStarting+=(s,e)=>e.Cancel=e.Uri!="about:blank"&&!ValidWeb(e.Uri);
        browser.NewWindowRequested+=(s,e)=>{
            e.Handled=true;
            if(e.IsUserInitiated && ValidWeb(e.Uri))browser.Navigate(e.Uri);
        };
        browser.SourceChanged+=(s,e)=>{
            if(token>0&&ValidWeb(browser.Source))Send("address",browser.Source);
        };
        browser.NavigationCompleted+=(s,e)=>{
            if(!e.IsSuccess && token>0 && e.WebErrorStatus!=CoreWebView2WebErrorStatus.OperationCanceled)Send("error","");
        };
        guest.Enter+=(s,e)=>{if(token>0)Send("activate","");};
        guest.ZoomFactor=.84;
    }
    void Full(bool enable)
    {
        if(enable==fullscreen)return;
        fullscreen=enable;
        if(enable){
            oldState=WindowState;
            saved=WindowState==FormWindowState.Normal?Bounds:RestoreBounds;
            WindowState=FormWindowState.Normal;
            FormBorderStyle=FormBorderStyle.None;
            Bounds=Screen.FromControl(this).Bounds;
        }else{
            FormBorderStyle=FormBorderStyle.Sizable;
            Bounds=saved;WindowState=oldState;
        }
    }
    void Send(string type,string url)
    {
        if(!closing)shell.CoreWebView2.PostWebMessageAsJson(json.Serialize(new {token,type,url}));
    }
    void OnMessage(object sender,CoreWebView2WebMessageReceivedEventArgs ev)
    {
        if(closing || ev.Source!=home || shell.CoreWebView2.Source!=home)return;
        try{
            var data=json.Deserialize<Dictionary<string,object>>(ev.WebMessageAsJson);
            int id=Convert.ToInt32(data["token"]);
            var kind=(string)data["type"];
            if(kind=="open"){
                var url=(string)data["url"];
                if(!ValidWeb(url))return;
                token=id;
                guest.CoreWebView2.Navigate(url);
            }else if(id==token && kind=="close"){
                token=-1;
                guest.Visible=false;
                guest.CoreWebView2.Navigate("about:blank");
            }else if(id==token && kind=="layout"){
                if(!(bool)data["visible"]){guest.Visible=false;guest.CoreWebView2.IsMuted=true;return;}
                double scale=shell.ClientSize.Width/Math.Max(1,Convert.ToDouble(data["viewport"]));
                Func<object,int> px=o=>(int)Math.Round(Convert.ToDouble(o)*scale);
                var rect=new Rectangle(px(data["x"]),px(data["y"]),px(data["width"]),px(data["height"]));
                rect.Intersect(shell.ClientRectangle);
                if(rect.Width<4||rect.Height<4){guest.Visible=false;return;}
                guest.Bounds=rect;
                var clip=new Region(guest.ClientRectangle);
                foreach(var item in (ArrayList)data["cover"]){
                    var row=(ArrayList)item;
                    clip.Exclude(new Rectangle(px(row[0])-rect.X-1,px(row[1])-rect.Y-1,px(row[2])+2,px(row[3])+2));
                }
                var old=guest.Region;
                guest.Region=clip;
                if(old!=null)old.Dispose();
                if(!guest.Visible)guest.CoreWebView2.IsMuted=false;
                guest.Visible=true;
                guest.BringToFront();
            }
        }catch(Exception ex){if(test)Fail(ex.ToString());}
    }
    string Report(){return Path.Combine(Path.GetTempPath(),"Nexus-OX-webview-test.txt");}
    void Fail(string error)
    {
        Environment.ExitCode=1;
        if(test) File.WriteAllText(Report(),error);
        else MessageBox.Show(error,"Nexus OX");
        Close();
    }
    async Task WaitFor(string expr)
    {
        for(int i=0;i<150;i++){
            if(await shell.CoreWebView2.ExecuteScriptAsync("Boolean("+expr+")")=="true")return;
            await Task.Delay(100);
        }
        throw new Exception("Zaman aşımı "+expr+" "+shell.CoreWebView2.Source);
    }
    async Task Smoke()
    {
        var app=shell.CoreWebView2;
        await WaitFor("typeof enterRoom==='function' && document.readyState==='complete'");
        await app.ExecuteScriptAsync("enterRoom()");
        await WaitFor("typeof game==='object' && game && document.querySelector('#win-modem')");
        await app.ExecuteScriptAsync("line.state='dialing';finishDial();");
        await WaitFor("document.querySelector('#win-web')");
        string demo=new Uri(new Uri(home),"/index.html").AbsoluteUri;
        await app.ExecuteScriptAsync("opened.get('web').go({external:"+json.Serialize(demo)+"})");
        await WaitFor("document.querySelector('.guestPane')");
        for(int k=0;k<160 && (!guest.Visible || guest.CoreWebView2.Source!=demo);k++)await Task.Delay(100);
        if(!guest.Visible || guest.Width<300 || guest.CoreWebView2.Source!=demo)throw new Exception("WebView yerleşimi "+guest.Visible+" "+guest.Bounds+" "+guest.CoreWebView2.Source);
        var log="Yerel web görünümü "+guest.Bounds;
        await app.ExecuteScriptAsync("opened.get('web').go({external:'https://example.com/'})");
        for(int k=0;k<140 && !guest.CoreWebView2.DocumentTitle.Contains("Example Domain");k++)await Task.Delay(100);
        log+="\r\nGerçek site "+guest.CoreWebView2.Source+" / "+guest.CoreWebView2.DocumentTitle+" / "+guest.Visible;
        await app.ExecuteScriptAsync("openApp('chat')");
        await Task.Delay(400);
        await app.ExecuteScriptAsync("closeWin('chat');opened.get('web').go(0)");
        await WaitFor("document.querySelector('.directory')");
        await Task.Delay(250);
        if(guest.Visible)throw new Exception("Görünüm kapanmadı");
        File.WriteAllText(Report(),log+"\r\nPusula'ya dönüş tamam.");
        Close();
    }
}
