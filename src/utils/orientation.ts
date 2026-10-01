let attempted = false;

type LockableOrientation = ScreenOrientation & {
  lock?: (orientation: string) => Promise<void>;
};

/** Thử vào toàn màn hình và khóa ngang. Lỗi hoặc không hỗ trợ thì bỏ qua, đã có xoay bằng CSS làm dự phòng. */
export function tryLockLandscape(): void {
  if (attempted) return;
  attempted = true;
  if (!window.matchMedia('(pointer: coarse)').matches) return;

  void (async () => {
    try {
      if (!document.fullscreenElement) await document.documentElement.requestFullscreen();
      await (screen.orientation as LockableOrientation).lock?.('landscape');
    } catch {
      /* iOS hoặc trình duyệt từ chối: giữ nguyên cách xoay bằng CSS */
    }
  })();
}