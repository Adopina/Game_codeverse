import time
from selenium import webdriver
from selenium.webdriver.chrome.options import Options
from selenium.webdriver.common.by import By

opts = Options()
opts.add_argument('--headless=new')
opts.add_argument('--no-sandbox')
opts.add_argument('--disable-dev-shm-usage')
opts.add_argument('--window-size=1280,720')
opts.add_argument('--autoplay-policy=no-user-gesture-required')

driver = webdriver.Chrome(options=opts)
try:
    driver.get('http://localhost:3000')
    time.sleep(2)
    print('Page title:', driver.title)

    # Click START GAME
    btn = driver.find_element(By.XPATH, "//button[contains(., 'START GAME')]")
    btn.click()
    time.sleep(1)

    result = driver.execute_script('''
        const canvas = document.querySelector('canvas');
        if (!canvas) return { error: 'NO_CANVAS' };
        const stream = canvas.captureStream ? canvas.captureStream(30) : null;
        if (!stream) return { error: 'NO_STREAM' };
        const types = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'];
        const supported = types.filter(t => MediaRecorder.isTypeSupported(t));
        return { hasCanvas: true, supportedTypes: supported };
    ''')
    print('MediaRecorder check:', result)
finally:
    driver.quit()
