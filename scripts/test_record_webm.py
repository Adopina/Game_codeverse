import time
import base64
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

    # Click START GAME
    btn = driver.find_element(By.XPATH, "//button[contains(., 'START GAME')]")
    btn.click()
    time.sleep(1)

    # Start MediaRecorder in browser
    driver.execute_script('''
        window.__chunks = [];
        const canvas = document.querySelector('canvas');
        const stream = canvas.captureStream(30);
        window.__recorder = new MediaRecorder(stream, { mimeType: 'video/webm;codecs=vp9' });
        window.__recorder.ondataavailable = e => {
            if (e.data && e.data.size > 0) window.__chunks.push(e.data);
        };
        window.__recorder.start(100);
        console.log('Recorder started');
    ''')

    time.sleep(3)

    # Stop MediaRecorder and convert to base64
    driver.execute_script('''
        window.__recorder.stop();
    ''')
    time.sleep(1)

    b64 = driver.execute_async_script('''
        const callback = arguments[arguments.length - 1];
        const blob = new Blob(window.__chunks, { type: 'video/webm' });
        const reader = new FileReader();
        reader.onloadend = () => {
            const base64data = reader.result.split(',')[1];
            callback(base64data);
        };
        reader.readAsDataURL(blob);
    ''')

    if b64:
        data = base64.b64decode(b64)
        print('Captured WebM bytes:', len(data))
        with open('test_output.webm', 'wb') as f:
            f.write(data)
        print('Successfully saved test_output.webm')
    else:
        print('No base64 data returned')

finally:
    driver.quit()
