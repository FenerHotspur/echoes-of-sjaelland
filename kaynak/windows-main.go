package main

import (
	_ "embed"
	"net"
	"net/http"
	"os"
	"os/exec"
	"path/filepath"
	"time"
)

//go:embed index.html
var page []byte

var PORT, PROFILE, WIN = "47833", "echoes-of-sjaelland-profile", "1600,900"

func findBrowser() string {
	roots := []string{os.Getenv("ProgramFiles(x86)"), os.Getenv("ProgramFiles"), os.Getenv("LocalAppData")}
	rel := []string{
		`Microsoft\Edge\Application\msedge.exe`,
		`Google\Chrome\Application\chrome.exe`,
		`BraveSoftware\Brave-Browser\Application\brave.exe`,
	}
	for _, r := range rel {
		for _, root := range roots {
			if root == "" {
				continue
			}
			p := filepath.Join(root, r)
			if _, err := os.Stat(p); err == nil {
				return p
			}
		}
	}
	return ""
}

func main() {
	// sabit port: kayitlar (localStorage) her acilista ayni adreste kalsin
	ln, err := net.Listen("tcp", "127.0.0.1:"+PORT)
	if err != nil {
		ln, err = net.Listen("tcp", "127.0.0.1:0")
		if err != nil {
			return
		}
	}
	go http.Serve(ln, http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "text/html; charset=utf-8")
		w.Write(page)
	}))
	url := "http://" + ln.Addr().String() + "/"
	if b := findBrowser(); b != "" {
		profile := filepath.Join(os.TempDir(), PROFILE)
		cmd := exec.Command(b, "--app="+url, "--start-fullscreen", "--autoplay-policy=no-user-gesture-required", "--window-size="+WIN, "--user-data-dir="+profile, "--no-first-run", "--disable-features=Translate")
		if cmd.Start() == nil {
			cmd.Wait()
			return
		}
	}
	// tarayici bulunamazsa varsayilan tarayicida ac
	exec.Command("rundll32", "url.dll,FileProtocolHandler", url).Start()
	time.Sleep(6 * time.Hour)
}
