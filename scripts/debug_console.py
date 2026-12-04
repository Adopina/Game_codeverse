import time
from selenium import webdriver
from selenium.webdriver.chrome.options import Options

opt = Options()
opt.add_argument('--headless=new')
opt.add_argument('--no-sandbox')
opt.set_capability('goog:loggingPrefs', {'browser': 'ALL'})
d = webdriver.Chrome(options=opt)
try:
    d.get('http://localhost:3000/')
    time.sleep(2)
    d.execute_script("""
        window.__playerStore.getState().setCharacter('leo');
        window.__gameStore.getState().confirmCharacterSelection('leo');
        window.__gameStore.getState().completeArrivalCinematic();
        window.__gameStore.getState().completeArrivalDialogue();
        window.__gameStore.getState().toggleKingdomsMap();
    """)
    time.sleep(2)
    logs = d.get_log('browser')
    print("=== BROWSER LOGS AFTER toggleKingdomsMap ===")
    for l in logs:
        print(l)
finally:
    d.quit()
