import os
import time
from selenium import webdriver
from selenium.webdriver.chrome.options import Options
from selenium.webdriver.common.by import By

def main():
    chrome_options = Options()
    chrome_options.add_argument("--headless=new")
    chrome_options.add_argument("--window-size=1600,900")
    chrome_options.add_argument("--mute-audio")
    chrome_options.add_argument("--no-sandbox")
    chrome_options.add_argument("--disable-dev-shm-usage")
    chrome_options.add_argument("--enable-webgl")
    chrome_options.add_argument("--ignore-gpu-blocklist")

    output_dir = r"C:\Users\rajee\.gemini\antigravity\brain\344be9ca-4819-4400-9533-a0dcca915998"
    os.makedirs(output_dir, exist_ok=True)

    driver = webdriver.Chrome(options=chrome_options)
    try:
        print("[1] Opening http://localhost:3000/ ...")
        driver.get("http://localhost:3000/")
        time.sleep(2)

        # Clear localStorage to ensure fresh intro screen
        driver.execute_script("localStorage.clear(); location.reload();")
        time.sleep(3)

        # Step 1: Capture Intro Title Screen
        p1 = os.path.join(output_dir, "sequence_01_intro_title.png")
        driver.save_screenshot(p1)
        print(f"[OK] Saved {p1}")

        # Step 2: Trigger Story Cinematic
        print("[2] Triggering Story Cinematic...")
        driver.execute_script("window.__gameStore.getState().startIntroCinematic();")
        time.sleep(1.5)
        p2 = os.path.join(output_dir, "sequence_02_cinematic_story.png")
        driver.save_screenshot(p2)
        print(f"[OK] Saved {p2}")

        # Step 3: Skip to 3D Character Selection
        print("[3] Navigating to 3D Character Selection...")
        driver.execute_script("window.__gameStore.getState().skipCinematic();")
        time.sleep(3)
        p3 = os.path.join(output_dir, "sequence_03_character_selection_3d.png")
        driver.save_screenshot(p3)
        print(f"[OK] Saved {p3}")

        # Step 4: Confirm Leo & Enter Core Nexus with GLB character and props
        print("[4] Confirming Leo & Entering Core Nexus 3D scene...")
        driver.execute_script("""
            window.__playerStore.getState().setCharacter('leo');
            window.__gameStore.getState().confirmCharacterSelection('leo');
            window.__gameStore.getState().completeArrivalCinematic();
            window.__gameStore.getState().completeArrivalDialogue();
        """)
        time.sleep(4)
        p4 = os.path.join(output_dir, "sequence_04_core_nexus_glb_characters.png")
        driver.save_screenshot(p4)
        print(f"[OK] Saved {p4}")

        # Step 5: Open Kingdoms Map Modal showing all kingdoms unlocked
        print("[5] Opening Kingdoms Map Modal...")
        driver.execute_script("window.__gameStore.getState().toggleKingdomsMap();")
        time.sleep(1)
        p5 = os.path.join(output_dir, "sequence_05_kingdoms_map_unlocked.png")
        driver.save_screenshot(p5)
        print(f"[OK] Saved {p5}")

        # Step 6: Close Map & Enter Logical Forest with KayKit assets
        print("[6] Entering Logical Forest (Whole Kingdom) with KayKit foliage...")
        driver.execute_script("""
            window.__gameStore.getState().toggleKingdomsMap();
            window.__progStore.getState().enterKingdom('logical-forest');
            window.__playerStore.setState({ position: [0, 0.5, 14] });
        """)
        time.sleep(4)
        p6 = os.path.join(output_dir, "sequence_06_logical_forest_kaykit.png")
        driver.save_screenshot(p6)
        print(f"[OK] Saved {p6}")

        # Step 7: Fast-Travel to Unlocked Java Kingdom Realm
        print("[7] Fast-Traveling to Unlocked Java Kingdom Realm...")
        driver.execute_script("""
            window.__progStore.getState().enterKingdom('java-kingdom');
            window.__playerStore.setState({ position: [0, 0.5, 12] });
        """)
        time.sleep(3)
        p7 = os.path.join(output_dir, "sequence_07_unlocked_java_realm.png")
        driver.save_screenshot(p7)
        print(f"[OK] Saved {p7}")

        # Step 8: Check Console Logs
        logs = driver.get_log("browser")
        severe_errors = [l for l in logs if l.get('level') == 'SEVERE']
        print(f"Browser console check: {len(logs)} logs found, {len(severe_errors)} severe errors.")
        if severe_errors:
            for e in severe_errors:
                print(f"  SEVERE: {e.get('message')}")
        else:
            print("  Clean browser console: 0 severe errors!")

    finally:
        driver.quit()
        print("Done.")

if __name__ == "__main__":
    main()
