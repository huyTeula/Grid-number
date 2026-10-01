import './style.css';
import { Application } from 'pixi.js';
import { VIEW_HEIGHT, VIEW_WIDTH } from './config';
import type { RoundResult } from './core/score';
import { SceneManager } from './scenes/sceneManager';
import { MenuScene } from './scenes/menuScene';
import { PlayScene } from './scenes/playScene';
import { ResultScene } from './scenes/resultScene';
import { THEME_IDS, loadRandomTheme, loadTheme } from './theme/themeLoader';

async function bootstrap(): Promise<void> {
  const app = new Application();
  await app.init({
    width: VIEW_WIDTH,
    height: VIEW_HEIGHT,
    background: '#1b2733',
    antialias: true,
    resolution: window.devicePixelRatio || 1,
    autoDensity: true,
  });
  document.getElementById('app')!.appendChild(app.canvas);
  document.documentElement.style.setProperty('--ratio', String(VIEW_WIDTH / VIEW_HEIGHT));

  THEME_IDS.forEach((id) => void loadTheme(id)); // load sẵn ở nền

  const scenes = new SceneManager(app);

  const goMenu = () => scenes.change(new MenuScene({ onStart: goPlay }));
    const goPlay = async () => {
    const theme = await loadRandomTheme();
    await scenes.change(
      new PlayScene(app, theme, { onFinish: goResult, onExit: goMenu }),
    );
  };
  const goResult = (result: RoundResult) =>
    scenes.change(new ResultScene(result, { onReplay: goPlay, onMenu: goMenu }));

  await goMenu();
}

void bootstrap();