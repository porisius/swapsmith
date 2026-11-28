// Swapsmith desktop (Tauri): the same Swapsmith page, plus direct access to your game folders.
// Everything Swapsmith keeps (files, gear lists, macros, settings) stays in the page's own storage, like in a browser.
// The page can only use the commands below, and they only read or write inside the game folders you pick.
#![cfg_attr(
    all(not(debug_assertions), target_os = "windows"),
    windows_subsystem = "windows"
)]

mod folders;

use folders::*;
use serde::Deserialize;
use serde_json::{json, Value};
use std::fs;
use std::path::{Path, PathBuf};
use std::sync::Mutex;
use tauri::{AppHandle, Manager, State};
use tauri_plugin_dialog::DialogExt;
use tauri_plugin_opener::OpenerExt;

// which private server's folders are in use ("" is retail)
struct Server(Mutex<String>);

// errors go back as {error, code} so the page can say what went wrong in plain words
type R<T> = Result<T, Value>;
fn fail(msg: impl Into<String>, code: &str) -> Value {
    json!({ "error": msg.into(), "code": code })
}
fn io<E: std::fmt::Display>(e: E) -> Value {
    fail(e.to_string(), "")
}
fn s(p: &Path) -> String {
    p.to_string_lossy().into_owned()
}
fn server(st: &State<'_, Server>) -> String {
    st.0.lock().map(|g| g.clone()).unwrap_or_default()
}

// ---------- settings: where your game folders are ----------
// retail's folders sit at the top; each private server keeps its own under servers[name]
fn cfg_file(app: &AppHandle) -> R<PathBuf> {
    Ok(app
        .path()
        .app_config_dir()
        .map_err(io)?
        .join("folders.json"))
}
fn read_all(app: &AppHandle) -> Value {
    cfg_file(app)
        .ok()
        .and_then(|f| fs::read_to_string(f).ok())
        .and_then(|t| serde_json::from_str::<Value>(&t).ok())
        .filter(|v| v.is_object())
        .unwrap_or_else(|| json!({}))
}
fn read_cfg(app: &AppHandle, server: &str) -> Value {
    let a = read_all(app);
    if server.is_empty() {
        a
    } else {
        a.get("servers")
            .and_then(|x| x.get(server))
            .cloned()
            .filter(|v| v.is_object())
            .unwrap_or_else(|| json!({}))
    }
}
fn write_cfg(app: &AppHandle, c: &Value, server: &str) -> R<()> {
    let mut a = read_all(app);
    if server.is_empty() {
        let o = a.as_object_mut().unwrap();
        for k in KINDS.iter() {
            match c
                .get(k.id)
                .and_then(|v| v.as_str())
                .filter(|v| !v.is_empty())
            {
                Some(v) => {
                    o.insert(k.id.into(), json!(v));
                }
                None => {
                    o.remove(k.id);
                }
            }
        }
    } else {
        if !a.get("servers").map_or(false, |x| x.is_object()) {
            a["servers"] = json!({});
        }
        a["servers"][server] = c.clone();
    }
    let f = cfg_file(app)?;
    if let Some(d) = f.parent() {
        fs::create_dir_all(d).map_err(io)?;
    }
    fs::write(&f, serde_json::to_string_pretty(&a).map_err(io)?).map_err(io)
}
fn folder_of(app: &AppHandle, server: &str, kind: &str) -> Option<String> {
    read_cfg(app, server)
        .get(kind)
        .and_then(|v| v.as_str())
        .filter(|v| !v.is_empty())
        .map(String::from)
}

// the folder a job file goes in, under the picked root
fn root_of(app: &AppHandle, server: &str, place: &str) -> R<PathBuf> {
    let (k, segs) = sub(place).ok_or_else(|| fail(format!("Unknown folder {place}"), ""))?;
    let base = folder_of(app, server, k).ok_or_else(|| {
        json!({ "error": format!("Set your {} folder first", kind(k).map(|x| x.label).unwrap_or(k)), "code": "nofolder", "kind": k })
    })?;
    Ok(ci(Path::new(&base), segs))
}
fn path_in(app: &AppHandle, st: &State<'_, Server>, place: &str, rel: &str) -> R<PathBuf> {
    let root = root_of(app, &server(st), place)?;
    inside(&root, rel).map_err(|_| fail(format!("That path is outside the {place} folder"), ""))
}

// what the page sends to write: text, or bytes as base64
#[derive(Deserialize)]
struct Data {
    text: Option<String>,
    b64: Option<String>,
}
fn data_bytes(d: &Data, windows_lines: bool) -> R<Vec<u8>> {
    if let Some(t) = &d.text {
        return Ok(if windows_lines { crlf(t) } else { t.clone() }.into_bytes());
    }
    b64_decode(d.b64.as_deref().unwrap_or(""))
        .ok_or_else(|| fail("Couldn’t read the data to save", ""))
}

// ---------- commands the page can call ----------
#[tauri::command]
fn ss_server(st: State<'_, Server>, name: String) -> String {
    if let Ok(mut g) = st.0.lock() {
        *g = name.clone();
    }
    name
}

#[tauri::command]
fn ss_folders(app: AppHandle, st: State<'_, Server>) -> Value {
    let srv = server(&st);
    let mut out = serde_json::Map::new();
    for k in KINDS.iter() {
        let p = folder_of(&app, &srv, k.id).unwrap_or_default();
        let retail = if srv.is_empty() {
            String::new()
        } else {
            folder_of(&app, "", k.id).unwrap_or_default()
        };
        let found: Vec<String> = guesses(k)
            .iter()
            .filter(|g| looks_right(k, g))
            .map(|g| s(g))
            .collect();
        out.insert(k.id.into(), json!({ "path": p, "ok": !p.is_empty() && Path::new(&p).exists(), "retail": retail, "found": found }));
    }
    out.insert("server".into(), json!(srv));
    Value::Object(out)
}

#[tauri::command]
fn ss_set_folder(
    app: AppHandle,
    st: State<'_, Server>,
    kind: String,
    p: Option<String>,
) -> R<Value> {
    let k = folders::kind(&kind).ok_or_else(|| fail(format!("Unknown folder {kind}"), ""))?;
    let srv = server(&st);
    let mut c = read_cfg(&app, &srv);
    let p = p.unwrap_or_default();
    if p.is_empty() {
        if let Some(o) = c.as_object_mut() {
            o.remove(k.id);
        }
        write_cfg(&app, &c, &srv)?;
        return Ok(json!({ "ok": true }));
    }
    if !Path::new(&p).is_dir() {
        return Ok(json!({ "ok": false, "why": "That folder doesn’t exist" }));
    }
    let looks = looks_right(k, Path::new(&p));
    c[k.id] = json!(p);
    write_cfg(&app, &c, &srv)?;
    Ok(json!({ "ok": true, "looks": looks }))
}

#[tauri::command]
async fn ss_pick_folder(app: AppHandle, st: State<'_, Server>, kind: String) -> R<Option<String>> {
    let k = folders::kind(&kind).ok_or_else(|| fail(format!("Unknown folder {kind}"), ""))?;
    let start = folder_of(&app, &server(&st), k.id)
        .map(PathBuf::from)
        .filter(|p| p.exists())
        .unwrap_or_else(|| start_dir(k));
    let picked = app
        .dialog()
        .file()
        .set_title(format!("Find your {} folder", k.label))
        .set_directory(start)
        .blocking_pick_folder();
    Ok(picked.and_then(|f| f.into_path().ok()).map(|p| s(&p)))
}

// list a folder: [{name, dir, size, mtime}]
#[tauri::command]
fn ss_list(app: AppHandle, st: State<'_, Server>, place: String, rel: String) -> R<Value> {
    let full = path_in(&app, &st, &place, &rel)?;
    if !full.is_dir() {
        return Ok(json!({ "exists": false, "path": s(&full), "items": [] }));
    }
    let mut items = vec![];
    for e in fs::read_dir(&full).map_err(io)?.flatten() {
        let name = e.file_name().to_string_lossy().into_owned();
        if name == "swapsmith-backups" {
            continue;
        }
        let md = fs::metadata(e.path()).ok();
        items.push(json!({
            "name": name,
            "dir": md.as_ref().map_or(false, |m| m.is_dir()),
            "size": md.as_ref().map_or(0, |m| m.len()),
            "mtime": md.as_ref().map_or(0.0, |m| ms(m.modified())),
        }));
    }
    Ok(json!({ "exists": true, "path": s(&full), "items": items }))
}

// text comes back as a string, anything else as base64
#[tauri::command]
fn ss_read(
    app: AppHandle,
    st: State<'_, Server>,
    place: String,
    rel: String,
    text: bool,
) -> R<String> {
    let full = path_in(&app, &st, &place, &rel)?;
    let b = fs::read(&full).map_err(io)?;
    Ok(if text {
        String::from_utf8_lossy(&b).into_owned()
    } else {
        b64_encode(&b)
    })
}

#[tauri::command]
fn ss_write(
    app: AppHandle,
    st: State<'_, Server>,
    place: String,
    rel: String,
    data: Data,
    need_dir: Option<bool>,
) -> R<Value> {
    if read_only(&place) {
        return Err(fail("Swapsmith only reads the game’s files", ""));
    }
    let full = path_in(&app, &st, &place, &rel)?;
    let dir = full.parent().map(Path::to_path_buf).unwrap_or_default();
    if need_dir.unwrap_or(false) && !dir.is_dir() {
        return Err(fail(format!("Folder not found: {}", s(&dir)), "nodir"));
    }
    fs::create_dir_all(&dir).map_err(io)?;
    let bak = backup(&full).map_err(io)?;
    fs::write(&full, data_bytes(&data, true)?).map_err(io)?;
    Ok(json!({ "path": s(&full), "backup": bak.map(|b| s(&b)) }))
}

#[tauri::command]
fn ss_show(app: AppHandle, st: State<'_, Server>, place: String, rel: String) -> R<bool> {
    let full = path_in(&app, &st, &place, &rel)?;
    if full.is_file() {
        app.opener().reveal_item_in_dir(&full).map_err(io)?;
    } else {
        let d = if full.exists() {
            full
        } else {
            full.parent().map(Path::to_path_buf).unwrap_or(full)
        };
        app.opener().open_path(s(&d), None::<&str>).map_err(io)?;
    }
    Ok(true)
}

// move a file out of the way, into swapsmith-backups (nothing is deleted)
#[tauri::command]
fn ss_retire(app: AppHandle, st: State<'_, Server>, place: String, rel: String) -> R<Value> {
    if read_only(&place) {
        return Err(fail("Swapsmith only reads the game’s files", ""));
    }
    let full = path_in(&app, &st, &place, &rel)?;
    if !full.is_file() {
        return Ok(json!({ "moved": false }));
    }
    let to = backup(&full).map_err(io)?;
    fs::remove_file(&full).map_err(io)?;
    Ok(json!({ "moved": true, "to": to.map(|t| s(&t)) }))
}

// downloads: a normal Save dialog
#[tauri::command]
async fn ss_save_as(app: AppHandle, filename: String, data: Data) -> R<Value> {
    let bytes = data_bytes(&data, false)?;
    let mut dlg = app.dialog().file().set_file_name(&filename);
    if let Ok(d) = app.path().download_dir() {
        dlg = dlg.set_directory(d);
    }
    let Some(picked) = dlg.blocking_save_file() else {
        return Ok(json!({ "canceled": true }));
    };
    let p = picked.into_path().map_err(io)?;
    fs::write(&p, bytes).map_err(io)?;
    Ok(json!({ "path": s(&p) }))
}

// links open in your normal browser
#[tauri::command]
fn ss_open_url(app: AppHandle, url: String) -> R<bool> {
    if !(url.starts_with("https://") || url.starts_with("http://")) {
        return Err(fail("Only web links can be opened", ""));
    }
    app.opener().open_url(url, None::<&str>).map_err(io)?;
    Ok(true)
}

// ---------- base64, so binary files (macro .dat files, zips) can cross to the page ----------
const B64: &[u8; 64] = b"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
fn b64_encode(b: &[u8]) -> String {
    let mut o = String::with_capacity((b.len() + 2) / 3 * 4);
    for c in b.chunks(3) {
        let n = (c[0] as u32) << 16
            | (*c.get(1).unwrap_or(&0) as u32) << 8
            | *c.get(2).unwrap_or(&0) as u32;
        o.push(B64[(n >> 18) as usize & 63] as char);
        o.push(B64[(n >> 12) as usize & 63] as char);
        o.push(if c.len() > 1 {
            B64[(n >> 6) as usize & 63] as char
        } else {
            '='
        });
        o.push(if c.len() > 2 {
            B64[n as usize & 63] as char
        } else {
            '='
        });
    }
    o
}
fn b64_decode(t: &str) -> Option<Vec<u8>> {
    let mut o = Vec::with_capacity(t.len() / 4 * 3);
    let (mut acc, mut bits) = (0u32, 0u32);
    for ch in t.bytes() {
        let v = match ch {
            b'A'..=b'Z' => ch - b'A',
            b'a'..=b'z' => ch - b'a' + 26,
            b'0'..=b'9' => ch - b'0' + 52,
            b'+' => 62,
            b'/' => 63,
            b'=' | b'\r' | b'\n' => continue,
            _ => return None,
        } as u32;
        acc = acc << 6 | v;
        bits += 6;
        if bits >= 8 {
            bits -= 8;
            o.push((acc >> bits) as u8);
            acc &= (1 << bits) - 1;
        }
    }
    Some(o)
}

fn main() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_opener::init())
        .manage(Server(Mutex::new(String::new())))
        .invoke_handler(tauri::generate_handler![
            ss_server,
            ss_folders,
            ss_set_folder,
            ss_pick_folder,
            ss_list,
            ss_read,
            ss_write,
            ss_show,
            ss_retire,
            ss_save_as,
            ss_open_url
        ])
        .run(tauri::generate_context!())
        .expect("Swapsmith couldn’t start");
}
