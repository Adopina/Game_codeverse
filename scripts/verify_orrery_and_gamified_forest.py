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

        # Clear localStorage and load clean state
        driver.execute_script("localStorage.clear(); location.reload();")
        time.sleep(3)

        # Fast forward into Core Nexus
        print("[2] Initializing Core Nexus state...")
        driver.execute_script("""
            window.__playerStore.getState().setCharacter('leo');
            window.__gameStore.getState().confirmCharacterSelection('leo');
            window.__gameStore.getState().completeArrivalCinematic();
            window.__gameStore.getState().completeArrivalDialogue();
        """)
        time.sleep(3)

        # Step 3: Capture Core Nexus with the Celestial Orrery Terminal stanchion
        p_nexus = os.path.join(output_dir, "orrery_03_core_nexus_terminal_stanchion.png")
        driver.save_screenshot(p_nexus)
        print(f"[OK] Saved {p_nexus}")

        # Step 4: Open 3D Celestial Orrery (Solar System Scope mode)
        print("[4] Opening 3D Celestial Kingdom Orrery (Solar System Scope)...")
        driver.execute_script("window.__gameStore.getState().toggleKingdomsMap();")
        time.sleep(3.5)

        p_orrery_sys = os.path.join(output_dir, "orrery_01_full_system_view.png")
        driver.save_screenshot(p_orrery_sys)
        print(f"[OK] Saved {p_orrery_sys}")

        # Step 5: Close-up inspection swoop of a kingdom (Logical Forest or Java Kingdom)
        print("[5] Selecting Java Kingdom for close-up inspection swoop...")
        driver.execute_script("""
            const buttons = Array.from(document.querySelectorAll('button'));
            const javaBtn = buttons.find(b => b.textContent && b.textContent.includes('Java Kingdom'));
            if (javaBtn) javaBtn.click();
        """)
        time.sleep(3)

        p_orrery_swoop = os.path.join(output_dir, "orrery_02_inspected_planet_swoop.png")
        driver.save_screenshot(p_orrery_swoop)
        print(f"[OK] Saved {p_orrery_swoop}")

        # Step 6: Close Orrery and Enter Logical Forest Kingdom
        print("[6] Warping to Logical Forest Kingdom...")
        driver.execute_script("""
            window.__gameStore.getState().toggleKingdomsMap();
            window.__progStore.getState().enterKingdom('logical-forest');
            window.__playerStore.setState({ position: [0, 0.5, 14] });
        """)
        time.sleep(3)

        # Step 7: Open Gamified Story Mode Puzzle 1.1 (Number Gate)
        print("[7] Opening Level 1.1 Silent Number Gate Gamified Puzzle...")
        driver.execute_script("window.__progStore.getState().openCodingWorkspace('1.1');")
        time.sleep(2)

        p_puzzle_1_1 = os.path.join(output_dir, "logical_forest_01_gamified_puzzle_1_1.png")
        driver.save_screenshot(p_puzzle_1_1)
        print(f"[OK] Saved {p_puzzle_1_1}")

        # Step 8: Open Gamified Story Mode Puzzle 1.3 (Odd-Even Keystone Bridge)
        print("[8] Opening Level 1.3 Odd-Even Bridge Gamified Puzzle...")
        driver.execute_script("window.__progStore.getState().openCodingWorkspace('1.3');")
        time.sleep(2)

        p_puzzle_1_3 = os.path.join(output_dir, "logical_forest_02_odd_even_bridge_puzzle.png")
        driver.save_screenshot(p_puzzle_1_3)
        print(f"[OK] Saved {p_puzzle_1_3}")

        # Step 9: Restore all 10 Logical Forest landmarks and view in-world 3D beauty
        print("[9] Restoring all 10 Logical Forest landmarks in 3D world...")
        driver.execute_script("""
            window.__progStore.getState().closeCodingWorkspace();
            window.__progStore.setState({
                completedLevelIds: ['1.1', '1.2', '1.3', '1.4', '1.5', '2.1', '2.2', '2.3', '2.4', '2.5'],
                restorationFlags: {
                    gateLanterns: true,
                    countingGarden: true,
                    oddEvenBridge: true,
                    marketStalls: true,
                    villageHeartstone: true,
                    storageChest: true,
                    namekeeperWorkshop: true,
                    valueCrystals: true,
                    changingInventory: true,
                    memoryTree: true
                }
            });
            window.__playerStore.setState({ position: [0, 0.5, 2] });
        """)
        time.sleep(3.5)

        p_restored_world = os.path.join(output_dir, "logical_forest_03_fully_restored_world.png")
        driver.save_screenshot(p_restored_world)
        print(f"[OK] Saved {p_restored_world}")

        print("[SUCCESS] All screenshots captured successfully!")

    finally:
        driver.quit()

if __name__ == "__main__":
    main()
