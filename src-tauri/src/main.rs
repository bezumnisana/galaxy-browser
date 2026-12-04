#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]
use std::sync::Mutex;
use tauri::{AppHandle, Emitter, LogicalPosition, LogicalSize, Manager, State, Url, WebviewBuilder, WebviewUrl};

// Область, куда помещаются вкладки: [x, y, w, h] в логических пикселях
struct Ui(Mutex<[f64; 4]>);

fn apply(app: &AppHandle, r: [f64; 4]) {
    for (label, w) in app.webviews() {
        if label != "main" {
            let _ = w.set_position(LogicalPosition::new(r[0], r[1]));
            let _ = w.set_size(LogicalSize::new(r[2], r[3]));
        }
    }
}

#[tauri::command]
async fn set_rect(app: AppHandle, ui: State<'_, Ui>, x: f64, y: f64, w: f64, h: f64) -> Result<(), String> {
    *ui.0.lock().unwrap() = [x, y, w, h];
    apply(&app, [x, y, w, h]);
    Ok(())
}

#[tauri::command]
async fn open_tab(app: AppHandle, ui: State<'_, Ui>, id: String, url: String, cfg: String, incog: bool) -> Result<(), String> {
    let win = app.get_window("main").ok_or("no window")?;
    let r = *ui.0.lock().unwrap();
    let parsed: Url = url.parse::<Url>().map_err(|e| e.to_string())?;
    let (app2, id2) = (app.clone(), id.clone());
    let script = format!("window.__G={};{}{}", cfg, include_str!("../../src/galaxy.js"), include_str!("../../src/inject.js"));
    let builder = WebviewBuilder::new(&id, WebviewUrl::External(parsed)).initialization_script(script).incognito(incog).on_download({ let a = app.clone(); move |_, ev| {
        match ev {
            tauri::webview::DownloadEvent::Requested { url, destination } => { let _ = a.emit("dl", (url.to_string(), destination.to_string_lossy().to_string(), "start".to_string(), String::new())); }
            tauri::webview::DownloadEvent::Finished { url, path, success } => { let size = path.as_ref().and_then(|p| std::fs::metadata(p).ok()).map(|m| m.len().to_string()).unwrap_or_default(); let _ = a.emit("dl", (url.to_string(), path.map(|p| p.to_string_lossy().to_string()).unwrap_or_default(), if success { "ok".to_string() } else { "fail".to_string() }, size)); }
            _ => {}
        }
        true
    } }).on_navigation(move |u| {
        if u.host_str() == Some("galaxy-cmd.invalid") {
            let c = format!("{}{}", u.path().trim_matches('/'), u.query().map(|q| format!("?{}", q)).unwrap_or_default());
            if c != "fs" { let _ = app2.emit("cmd", c); return false; }
            if let Some(w) = app2.get_window("main") { let f = w.is_fullscreen().unwrap_or(false); let _ = w.set_fullscreen(!f); }
            return false;
        }
        let _ = app2.emit("nav", (id2.clone(), u.to_string()));
        true
    });
    win
        .add_child(builder, LogicalPosition::new(r[0], r[1]), LogicalSize::new(r[2], r[3]))
        .map_err(|e| e.to_string())?;
    Ok(())
}

// Показать одну вкладку, остальные скрыть. Пустой id = скрыть все (стартовая страница)
#[tauri::command]
async fn show_tab(app: AppHandle, id: String) {
    for (label, w) in app.webviews() {
        if label == "main" { continue; }
        let _ = if label == id { w.show() } else { w.hide() };
    }
}

#[tauri::command]
async fn close_tab(app: AppHandle, id: String) {
    if let Some(w) = app.get_webview(&id) { let _ = w.close(); }
}

#[tauri::command]
async fn tab_eval(app: AppHandle, id: String, js: String) {
    if let Some(w) = app.get_webview(&id) { let _ = w.eval(&js); }
}

#[tauri::command]
async fn fullscreen(app: AppHandle) {
    if let Some(w) = app.get_window("main") { let f = w.is_fullscreen().unwrap_or(false); let _ = w.set_fullscreen(!f); }
}

#[tauri::command]
async fn show_file(path: String) {
    #[cfg(windows)]
    { let _ = std::process::Command::new("explorer").arg(format!("/select,{}", path)).spawn(); }
    #[cfg(not(windows))]
    { let _ = path; }
}

#[tauri::command]
async fn startup_url() -> Option<String> {
    std::env::args().skip(1).find(|a| a.starts_with("http://") || a.starts_with("https://"))
}

fn main() {
    tauri::Builder::default()
        .manage(Ui(Mutex::new([0.0, 80.0, 1200.0, 720.0])))
        .invoke_handler(tauri::generate_handler![set_rect, open_tab, show_tab, close_tab, tab_eval, fullscreen, show_file, startup_url])
        .run(tauri::generate_context!())
        .expect("error while running app");
}
