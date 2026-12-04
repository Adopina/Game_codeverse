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
        driver.execute_script("localStorage.clear(); location.reload();")
        time.sleep(3)

        # Trigger Story Cinematic Scene 1
        print("[2] Triggering Story Cinematic Scene 1...")
        driver.execute_script("window.__gameStore.getState().startIntroCinematic();")
        time.sleep(3.5)
        p1 = os.path.join(output_dir, "cinematic_v3_scene1_connected.png")
        driver.save_screenshot(p1)
        print(f"[OK] Saved {p1}")

        # Advance to Scene 2
        print("[3] Advancing to Scene 2 (The Unknown Signal)...")
        driver.execute_script("window.__gameStore.getState().nextCinematicScene();")
        time.sleep(3.5)
        p2 = os.path.join(output_dir, "cinematic_v3_scene2_signal.png")
        driver.save_screenshot(p2)
        print(f"[OK] Saved {p2}")

        # Advance to Scene 3
        print("[4] Advancing to Scene 3 (The Great Disconnection)...")
        driver.execute_script("window.__gameStore.getState().nextCinematicScene();")
        time.sleep(3.5)
        p3 = os.path.join(output_dir, "cinematic_v3_scene3_disconnection.png")
        driver.save_screenshot(p3)
        print(f"[OK] Saved {p3}")

        # Advance to Scene 4
        print("[5] Advancing to Scene 4 (A New Journey)...")
        driver.execute_script("window.__gameStore.getState().nextCinematicScene();")
        time.sleep(3.5)
        p4 = os.path.join(output_dir, "cinematic_v3_scene4_dawn_heroes.png")
        driver.save_screenshot(p4)
        print(f"[OK] Saved {p4}")

        # Advance to Scene 5
        print("[6] Advancing to Scene 5 (The Adventure Begins)...")
        driver.execute_script("window.__gameStore.getState().nextCinematicScene();")
        time.sleep(3.5)
        p5 = os.path.join(output_dir, "cinematic_v3_scene5_adventure_begins.png")
        driver.save_screenshot(p5)
        print(f"[OK] Saved {p5}")

        print("[SUCCESS] All 5 cinematic story scenes captured!")

    finally:
        driver.quit()

if __name__ == "__main__":
    main()
