import os
import time
import base64
from PIL import Image
from selenium import webdriver
from selenium.webdriver.chrome.options import Options
from selenium.webdriver.common.by import By
from selenium.webdriver.common.keys import Keys

ARTIFACT_DIR = r"C:\Users\rajee\.gemini\antigravity\brain\344be9ca-4819-4400-9533-a0dcca915998"
PUBLIC_VIDEOS_DIR = os.path.join("client", "public", "videos")
os.makedirs(PUBLIC_VIDEOS_DIR, exist_ok=True)

opts = Options()
opts.add_argument('--headless=new')
opts.add_argument('--no-sandbox')
opts.add_argument('--disable-dev-shm-usage')
opts.add_argument('--window-size=1280,720')
opts.add_argument('--autoplay-policy=no-user-gesture-required')
opts.add_argument('--enable-webgl')

print("Starting headless Chrome driver...")
driver = webdriver.Chrome(options=opts)

frames_for_gif = []

try:
    print("Navigating to http://localhost:3000/ ...")
    driver.get("http://localhost:3000/")
    time.sleep(2.5)

    # Click START GAME
    start_btn = driver.find_element(By.XPATH, "//button[contains(., 'START GAME')]")
    start_btn.click()
    print("Clicked START GAME. Entering Story Cinematic...")
    time.sleep(1.5)

    # Initialize MediaRecorder on WebGL canvas
    print("Initializing WebGL Canvas MediaRecorder stream...")
    driver.execute_script('''
        window.__chunks = [];
        const canvas = document.querySelector('canvas');
        if (!canvas) {
            console.error("Canvas element not found!");
            return;
        }
        const stream = canvas.captureStream(30);
        const mime = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
            ? 'video/webm;codecs=vp9'
            : (MediaRecorder.isTypeSupported('video/webm;codecs=vp8') ? 'video/webm;codecs=vp8' : 'video/webm');
        console.log("Using MIME type:", mime);
        const recorder = new MediaRecorder(stream, {
            mimeType: mime,
            videoBitsPerSecond: 4000000
        });
        recorder.ondataavailable = e => {
            if (e.data && e.data.size > 0) window.__chunks.push(e.data);
        };
        recorder.start(100);
        window.__recorder = recorder;
    ''')
    print("MediaRecorder active! Recording Scene 1: A Connected Universe...")

    # Scene 1: Record 4.5 seconds
    t_end = time.time() + 4.5
    while time.time() < t_end:
        time.sleep(0.4)
    driver.save_screenshot(os.path.join(ARTIFACT_DIR, "cinematic_v2_scene1_connected.png"))
    frames_for_gif.append(Image.open(os.path.join(ARTIFACT_DIR, "cinematic_v2_scene1_connected.png")).resize((640, 360)))
    print("Captured Scene 1 frame.")

    # Advance to Scene 2
    body = driver.find_element(By.TAG_NAME, "body")
    body.send_keys(Keys.SPACE)
    print("Transitioned to Scene 2: The Unknown Signal. Recording...")
    time.sleep(1.0)
    t_end = time.time() + 4.0
    while time.time() < t_end:
        time.sleep(0.4)
    driver.save_screenshot(os.path.join(ARTIFACT_DIR, "cinematic_v2_scene2_signal.png"))
    frames_for_gif.append(Image.open(os.path.join(ARTIFACT_DIR, "cinematic_v2_scene2_signal.png")).resize((640, 360)))
    print("Captured Scene 2 frame.")

    # Advance to Scene 3
    body.send_keys(Keys.SPACE)
    print("Transitioned to Scene 3: The Great Disconnection. Recording...")
    time.sleep(1.0)
    t_end = time.time() + 4.0
    while time.time() < t_end:
        time.sleep(0.4)
    driver.save_screenshot(os.path.join(ARTIFACT_DIR, "cinematic_v2_scene3_disconnection.png"))
    frames_for_gif.append(Image.open(os.path.join(ARTIFACT_DIR, "cinematic_v2_scene3_disconnection.png")).resize((640, 360)))
    print("Captured Scene 3 frame.")

    # Advance to Scene 4
    body.send_keys(Keys.SPACE)
    print("Transitioned to Scene 4: A New Journey. Recording...")
    time.sleep(1.0)
    t_end = time.time() + 4.5
    while time.time() < t_end:
        time.sleep(0.4)
    driver.save_screenshot(os.path.join(ARTIFACT_DIR, "cinematic_v2_scene4_dawn_heroes.png"))
    frames_for_gif.append(Image.open(os.path.join(ARTIFACT_DIR, "cinematic_v2_scene4_dawn_heroes.png")).resize((640, 360)))
    print("Captured Scene 4 frame.")

    # Advance to Scene 5
    body.send_keys(Keys.SPACE)
    print("Transitioned to Scene 5: The Adventure Begins. Recording...")
    time.sleep(1.0)
    t_end = time.time() + 4.5
    while time.time() < t_end:
        time.sleep(0.4)
    driver.save_screenshot(os.path.join(ARTIFACT_DIR, "cinematic_v2_scene5_adventure_begins.png"))
    frames_for_gif.append(Image.open(os.path.join(ARTIFACT_DIR, "cinematic_v2_scene5_adventure_begins.png")).resize((640, 360)))
    print("Captured Scene 5 frame.")

    # Stop MediaRecorder
    print("Stopping MediaRecorder...")
    driver.execute_script("window.__recorder.stop();")
    time.sleep(1.5)

    # Retrieve WebM base64 data
    print("Exporting recorded video Blob...")
    b64_video = driver.execute_async_script('''
        const callback = arguments[arguments.length - 1];
        const blob = new Blob(window.__chunks, { type: 'video/webm' });
        const reader = new FileReader();
        reader.onloadend = () => {
            const base64data = reader.result.split(',')[1];
            callback(base64data);
        };
        reader.readAsDataURL(blob);
    ''')

    if b64_video:
        video_bytes = base64.b64decode(b64_video)
        webm_artifact_path = os.path.join(ARTIFACT_DIR, "codeverse_intro_cinematic.webm")
        webm_public_path = os.path.join(PUBLIC_VIDEOS_DIR, "codeverse_intro_cinematic.webm")

        with open(webm_artifact_path, "wb") as f:
            f.write(video_bytes)
        with open(webm_public_path, "wb") as f:
            f.write(video_bytes)

        print(f"SUCCESS: WebM Video written ({len(video_bytes):,} bytes)")
        print(f"Artifact destination: {webm_artifact_path}")
        print(f"Client public destination: {webm_public_path}")
    else:
        print("ERROR: Failed to retrieve video Blob data!")

    # Generate lightweight animated preview GIF using PIL
    if frames_for_gif:
        gif_path = os.path.join(ARTIFACT_DIR, "codeverse_cinematic_preview.gif")
        frames_for_gif[0].save(
            gif_path,
            save_all=True,
            append_images=frames_for_gif[1:],
            duration=1200,
            loop=0
        )
        print(f"SUCCESS: Animated GIF preview written ({os.path.getsize(gif_path):,} bytes) at {gif_path}")

finally:
    driver.quit()
    print("Driver session closed cleanly.")
