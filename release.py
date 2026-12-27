"""Build independent Tampermonkey releases from the public repository."""
from pathlib import Path
import re
import subprocess
from zipfile import ZipFile, ZIP_DEFLATED

BASE = "https://github.com/ZhenyuC-Dev/userscripts/releases/latest/download/"


def git(*args):
    return subprocess.check_output(["git", *args], text=True).strip()


def render(source):
    # Use the position of the last change in public main's history. Unchanged
    # scripts keep their version even when a different script is released.
    last = git("log", "-1", "--format=%H", "--", source.name)
    version = "2.0." + git("rev-list", "--count", last)
    header, body = source.read_text().split("// ==/UserScript==", 1)
    header = re.sub(r"^//\s*@(version|updateURL|downloadURL)\b.*\n", "", header, flags=re.M)
    url = BASE + source.name
    return (header + f"// @version      {version}\n// @updateURL    {url}\n"
            f"// @downloadURL  {url}\n// ==/UserScript==" + body)


if __name__ == "__main__":
    dist = Path("dist")
    dist.mkdir(exist_ok=True)
    with ZipFile(dist / "userscripts.zip", "w", ZIP_DEFLATED) as archive:
        for source in sorted(Path(".").glob("*.user.js")):
            target = dist / source.name
            target.write_text(render(source))
            archive.write(target, target.name)
