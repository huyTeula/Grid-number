import "./style.css";
import { Application } from "pixi.js";
import { initDevtools } from "@pixi/devtools";
import { DIGIT_FONT_FILE, DIGIT_FONT_NAME, VIEW_HEIGHT, VIEW_WIDTH } from "./config";
import type { RoundResult } from "./core/score";
import { SceneManager } from "./scenes/sceneManager";
import { MenuScene } from "./scenes/menuScene";
import { PlayScene } from "./scenes/playScene";
import { ResultScene } from "./scenes/resultScene";
import { THEME_IDS, loadRandomTheme, loadTheme } from "./theme/themeLoader";
import { setupScreenFit } from "./utils/screenFit";
import { tryLockLandscape } from "./utils/orientation";
import { UI_FONT_FILE, UI_FONT_NAME } from './config';
import { loadFont } from './utils/fonts';
import { LeaderboardScene } from './scenes/leaderBoardScene';
import { promptPlayerName } from './ui/namePrompt';
import { getPlayerName, setPlayerName } from './utils/playerName';
import { SettingsScene } from './scenes/settingScene';

async function bootstrap(): Promise<void> {
  let askedForName = false;
  const app = new Application();
  await app.init({
    width: VIEW_WIDTH,
    height: VIEW_HEIGHT,
    background: "#1b2733",
    antialias: false,
    resolution: 1.5,
    autoDensity: true,
  });
  app.ticker.maxFPS = 45;
  if (import.meta.env.DEV) {
    initDevtools({ app });
  }
  document.getElementById("app")!.appendChild(app.canvas);
  setupScreenFit(app);

  THEME_IDS.forEach((id) => void loadTheme(id)); // load sẵn ở nền
  const base = import.meta.env.BASE_URL;
  await Promise.all([
    loadFont(`${base}${UI_FONT_FILE}`, UI_FONT_NAME),
    loadFont(`${base}${DIGIT_FONT_FILE}`, DIGIT_FONT_NAME),
    console.log("Fonts loaded: ", UI_FONT_NAME, DIGIT_FONT_NAME),
  ]);
  const scenes = new SceneManager(app);

  const goMenu = () =>
    scenes.change(
      new MenuScene({ onStart: goPlay, onLeaderboard: goLeaderboard, onSettings: goSettings }),
    );
  const goSettings = async () => {
    const theme = await loadRandomTheme();
    await scenes.change(new SettingsScene(theme, { onBack: goMenu }));
  };
  const goLeaderboard = () => scenes.change(new LeaderboardScene({ onBack: goMenu }));
  const goPlay = async () => {
    tryLockLandscape();                       // phải gọi ngay khi vừa bấm nút
    const themePromise = loadRandomTheme();   // tải theme trong lúc người chơi nhập tên

    if (!getPlayerName() && !askedForName) {
      askedForName = true;                    // chỉ hỏi một lần mỗi lần mở trang
      const name = await promptPlayerName();
      if (name) setPlayerName(name);
    }

    const theme = await themePromise;
    await scenes.change(
      new PlayScene(app, theme, { onFinish: goResult, onExit: goMenu }),
    );
  };
  const goResult = (result: RoundResult) =>
    scenes.change(
      new ResultScene(result, {
        onReplay: goPlay,
        onMenu: goMenu,
        onLeaderboard: goLeaderboard,
      }),
    );

  await goMenu();
}

void bootstrap();
