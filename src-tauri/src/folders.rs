// Where the game folders are and how paths inside them are found. Standard library only.
use std::fs;
use std::path::{Path, PathBuf};
use std::time::{SystemTime, UNIX_EPOCH};

pub const WIN: bool = cfg!(windows);

pub struct Kind {
    pub id: &'static str,
    pub label: &'static str,
    // a picked folder looks right when it has one of these in it
    pub marks: &'static [&'static str],
    pub guess: &'static [&'static str],
}

pub const KINDS: [Kind; 3] = [
    Kind {
        id: "windower",
        label: "Windower",
        marks: &["addons", "Windower.exe"],
        guess: &[
            r"C:\Program Files (x86)\Windower4",
            r"C:\Program Files (x86)\Windower",
            r"C:\Windower4",
            r"C:\Windower",
            r"D:\Windower4",
            r"D:\Windower",
        ],
    },
    Kind {
        id: "ashita",
        label: "Ashita",
        marks: &["addons", "ashita-cli.exe", "config"],
        guess: &[
            r"C:\Ashita",
            r"C:\Ashita-v4beta",
            r"C:\Program Files (x86)\Ashita",
            r"D:\Ashita",
            r"C:\Games\Ashita",
        ],
    },
    Kind {
        id: "ffxi",
        label: "FINAL FANTASY XI",
        marks: &["USER", "pol.exe", "FFXiMain.dll"],
        guess: &[
            r"C:\Program Files (x86)\PlayOnline\SquareEnix\FINAL FANTASY XI",
            r"C:\Program Files\PlayOnline\SquareEnix\FINAL FANTASY XI",
            r"D:\PlayOnline\SquareEnix\FINAL FANTASY XI",
            r"C:\PlayOnline\SquareEnix\FINAL FANTASY XI",
        ],
    },
];

pub fn kind(id: &str) -> Option<&'static Kind> {
    KINDS.iter().find(|k| k.id == id)
}

// the folder a job file goes in: which picked folder it's under, and the folders below that
pub fn sub(place: &str) -> Option<(&'static str, &'static [&'static str])> {
    match place {
        "gearswap" => Some(("windower", &["addons", "GearSwap", "data"])),
        "lac" => Some(("ashita", &["config", "addons", "luashitacast"])),
        // FFXIStreamDeck overlays (the Gear page on the deck)
        "deck" => Some((
            "windower",
            &["addons", "FFXIStreamDeck", "data", "overlays"],
        )),
        "deckash" => Some((
            "ashita",
            &["config", "addons", "ffxistreamdeck", "overlays"],
        )),
        "user" => Some(("ffxi", &["USER"])),
        // the game's own files, for the character viewer: read only
        "game" => Some(("ffxi", &[])),
        _ => None,
    }
}

// Linux file names care about upper and lower case and Windows ones don't, so find each folder or file whatever its case
pub fn ci(base: &Path, segs: &[&str]) -> PathBuf {
    let mut cur = base.to_path_buf();
    for s in segs {
        let want = cur.join(s);
        if WIN || want.exists() {
            cur = want;
            continue;
        }
        let low = s.to_lowercase();
        let hit = fs::read_dir(&cur).ok().and_then(|rd| {
            rd.flatten()
                .map(|e| e.file_name().to_string_lossy().into_owned())
                .find(|n| n.to_lowercase() == low)
        });
        cur = match hit {
            Some(h) => cur.join(h),
            None => want,
        };
    }
    cur
}

pub fn looks_right(k: &Kind, p: &Path) -> bool {
    k.marks.iter().any(|m| ci(p, &[m]).exists())
}

pub fn home() -> PathBuf {
    std::env::var_os("HOME")
        .or_else(|| std::env::var_os("USERPROFILE"))
        .map(PathBuf::from)
        .unwrap_or_default()
}

// On Linux the game runs under Wine, Proton, Lutris or Bottles: the Windows folders sit inside a prefix's drive_c
pub fn prefixes() -> Vec<PathBuf> {
    if WIN {
        return vec![];
    }
    let h = home();
    let mut out = vec![h.join(".wine")];
    for st in [
        ".local/share/Steam",
        ".steam/steam",
        ".var/app/com.valvesoftware.Steam/.local/share/Steam",
    ] {
        out.push(h.join(st).join("steamapps/compatdata/230330/pfx"));
    }
    for d in [
        "Games",
        ".local/share/bottles/bottles",
        ".var/app/com.usebottles.bottles/data/bottles/bottles",
        ".local/share/lutris/prefixes",
    ] {
        if let Ok(rd) = fs::read_dir(h.join(d)) {
            let mut v: Vec<PathBuf> = rd.flatten().map(|e| e.path()).collect();
            v.sort();
            out.extend(v);
        }
    }
    out.into_iter()
        .filter(|p| p.join("drive_c").exists())
        .collect()
}

// the places worth suggesting for a kind of folder; on Linux, C:\Windower becomes <prefix>/drive_c/Windower
pub fn guesses(k: &Kind) -> Vec<PathBuf> {
    if WIN {
        return k.guess.iter().map(PathBuf::from).collect();
    }
    let mut v = vec![];
    for pf in prefixes() {
        for g in k
            .guess
            .iter()
            .filter(|g| g.to_uppercase().starts_with("C:"))
        {
            let segs: Vec<&str> = g[3..].split('\\').filter(|s| !s.is_empty()).collect();
            v.push(ci(&pf.join("drive_c"), &segs));
        }
    }
    v
}

// where a folder picker starts when nothing is set yet
pub fn start_dir(k: &Kind) -> PathBuf {
    if let Some(g) = guesses(k).into_iter().find(|g| g.exists()) {
        return g;
    }
    if WIN {
        return PathBuf::from(r"C:\");
    }
    match prefixes().into_iter().next() {
        Some(p) => p.join("drive_c"),
        None => home(),
    }
}

// a path inside root; nothing outside it can be named
pub fn inside(root: &Path, rel: &str) -> Result<PathBuf, String> {
    let segs: Vec<&str> = rel
        .split(|c| c == '/' || c == '\\')
        .filter(|s| !s.is_empty() && *s != ".")
        .collect();
    if segs.iter().any(|s| *s == ".." || s.contains(':')) {
        return Err("outside".into());
    }
    let full = ci(root, &segs);
    if !full.starts_with(root) {
        return Err("outside".into());
    }
    Ok(full)
}

// UTC date and time like 2026-11-13-17-05-35, for backup folder names
pub fn stamp() -> String {
    let s = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|d| d.as_secs())
        .unwrap_or(0) as i64;
    stamp_of(s)
}

pub fn stamp_of(s: i64) -> String {
    let (d, r) = (s.div_euclid(86400), s.rem_euclid(86400));
    let z = d + 719468;
    let era = z.div_euclid(146097);
    let doe = z - era * 146097;
    let yoe = (doe - doe / 1460 + doe / 36524 - doe / 146096) / 365;
    let doy = doe - (365 * yoe + yoe / 4 - yoe / 100);
    let mp = (5 * doy + 2) / 153;
    let day = doy - (153 * mp + 2) / 5 + 1;
    let m = if mp < 10 { mp + 3 } else { mp - 9 };
    let y = yoe + era * 400 + if m <= 2 { 1 } else { 0 };
    format!(
        "{:04}-{:02}-{:02}-{:02}-{:02}-{:02}",
        y,
        m,
        day,
        r / 3600,
        r % 3600 / 60,
        r % 60
    )
}

// before replacing a file, keep the old one in a swapsmith-backups folder next to it
pub fn backup(full: &Path) -> std::io::Result<Option<PathBuf>> {
    if !full.is_file() {
        return Ok(None);
    }
    let dir = full
        .parent()
        .unwrap_or(Path::new("."))
        .join("swapsmith-backups")
        .join(stamp());
    fs::create_dir_all(&dir)?;
    let to = dir.join(full.file_name().unwrap_or_default());
    fs::copy(full, &to)?;
    Ok(Some(to))
}

// the game reads Windows line endings
/// places Swapsmith may read but never write
pub fn read_only(place: &str) -> bool {
    place == "game"
}

pub fn crlf(s: &str) -> String {
    s.replace("\r\n", "\n").replace('\n', "\r\n")
}

pub fn ms(t: std::io::Result<SystemTime>) -> f64 {
    t.ok()
        .and_then(|t| t.duration_since(UNIX_EPOCH).ok())
        .map(|d| d.as_secs_f64() * 1000.0)
        .unwrap_or(0.0)
}
