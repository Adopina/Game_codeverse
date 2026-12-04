import os
import time
from selenium import webdriver
from selenium.webdriver.chrome.options import Options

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

        # Step 1: Capture Landing Page
        p1 = os.path.join(output_dir, "overhaul_01_landing_page.png")
        driver.save_screenshot(p1)
        print(f"[OK] Saved {p1}")

        # Step 2: Trigger Scene 1 (The Connected Universe)
        print("[2] Starting Cinematic Scene 1...")
        driver.execute_script("window.__gameStore.getState().startIntroCinematic();")
        time.sleep(2.5)
        p2 = os.path.join(output_dir, "overhaul_02_scene1_connected_universe.png")
        driver.save_screenshot(p2)
        print(f"[OK] Saved {p2}")

        # Step 3: Scene 2 (The Unknown Signal)
        print("[3] Advancing to Scene 2 (The Unknown Signal)...")
        driver.execute_script("window.__gameStore.getState().nextCinematicScene();")
        time.sleep(2.5)
        p3 = os.path.join(output_dir, "overhaul_03_scene2_unknown_signal.png")
        driver.save_screenshot(p3)
        print(f"[OK] Saved {p3}")

        # Step 4: Scene 3 (The Great Disconnection)
        print("[4] Advancing to Scene 3 (The Great Disconnection)...")
        driver.execute_script("window.__gameStore.getState().nextCinematicScene();")
        time.sleep(2.5)
        p4 = os.path.join(output_dir, "overhaul_04_scene3_great_disconnection.png")
        driver.save_screenshot(p4)
        print(f"[OK] Saved {p4}")

        # Step 5: Scene 4 (A New Journey)
        print("[5] Advancing to Scene 4 (A New Journey)...")
        driver.execute_script("window.__gameStore.getState().nextCinematicScene();")
        time.sleep(2.5)
        p5 = os.path.join(output_dir, "overhaul_05_scene4_new_journey.png")
        driver.save_screenshot(p5)
        print(f"[OK] Saved {p5}")

        # Step 6: Scene 5 (The Adventure Begins)
        print("[6] Advancing to Scene 5 (The Adventure Begins)...")
        driver.execute_script("window.__gameStore.getState().nextCinematicScene();")
        time.sleep(2.5)
        p6 = os.path.join(output_dir, "overhaul_06_scene5_adventure_begins.png")
        driver.save_screenshot(p6)
        print(f"[OK] Saved {p6}")

        # Step 7: Transition to Character Selection (Leo default selected)
        print("[7] Transitioning to Character Selection...")
        driver.execute_script("window.__gameStore.getState().nextCinematicScene();")
        time.sleep(3.5)
        p7 = os.path.join(output_dir, "overhaul_07_character_select_leo.png")
        driver.save_screenshot(p7)
        print(f"[OK] Saved {p7}")

        # Step 8: Select Clara (Camera glides to Clara)
        print("[8] Selecting Clara in Character Selection...")
        driver.execute_script("window.__playerStore.getState().setCharacter('clara');")
        time.sleep(2.5)
        p8 = os.path.join(output_dir, "overhaul_08_character_select_clara.png")
        driver.save_screenshot(p8)
        print(f"[OK] Saved {p8}")

        # Step 9: Confirm Clara and enter Core Nexus
        print("[9] Confirming Clara and entering Core Nexus...")
        driver.execute_script("""
            window.__gameStore.getState().confirmCharacterSelection('clara');
            window.__gameStore.getState().completeArrivalCinematic();
            window.__gameStore.getState().completeArrivalDialogue();
        """)
        time.sleep(4.0)
        p9 = os.path.join(output_dir, "overhaul_09_core_nexus_playable.png")
        driver.save_screenshot(p9)
        print(f"[OK] Saved {p9}")

        # Step 10: Check Console Logs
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
