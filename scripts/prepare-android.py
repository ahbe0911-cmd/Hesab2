"""Patch generated Capacitor 6 Android themes without replacing existing items."""
from pathlib import Path
import xml.etree.ElementTree as ET
root = Path(__file__).resolve().parents[1] / "android/app/src/main/res"
required = {"AppTheme", "AppTheme.NoActionBar", "AppTheme.NoActionBarLaunch"}
settings = {"android:statusBarColor": "#163AA3", "android:windowLightStatusBar": "false"}
found = set()
for path in sorted(root.glob("values*/styles.xml")):
    tree = ET.parse(path, parser=ET.XMLParser(target=ET.TreeBuilder(insert_comments=True)))
    changed = False
    for style in tree.getroot().findall("style"):
        name = style.get("name")
        if name not in required:
            continue
        if path.parent.name == "values":
            found.add(name)
        for key, value in settings.items():
            entries = [item for item in style.findall("item") if item.get("name") == key]
            if entries:
                entries[0].text = value
                for duplicate in entries[1:]:
                    style.remove(duplicate)
            else:
                ET.SubElement(style, "item", {"name": key}).text = value
        changed = True
    if changed:
        ET.indent(tree, space="    ")
        tree.write(path, encoding="utf-8", xml_declaration=True)
        print("Patched", path.relative_to(root))
if required - found:
    raise SystemExit("Missing Capacitor themes: " + ", ".join(sorted(required - found)))
print("Native status bar: #163AA3, white icons, including launch theme")
