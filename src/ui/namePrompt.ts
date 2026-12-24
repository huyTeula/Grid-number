import { NAME_MAX, sanitizeName } from '../utils/playerName';

/** Hiện hộp nhập tên. Trả về tên đã làm sạch, hoặc null nếu người chơi bỏ qua. */
export function promptPlayerName(initial = ''): Promise<string | null> {
  return new Promise((resolve) => {
    const overlay = document.createElement('div');
    overlay.className = 'name-modal';
    overlay.innerHTML = `
      <div class="name-modal__box" role="dialog" aria-modal="true">
        <h2>Nhập tên của bạn</h2>
        <p>Tên hiển thị trên bảng điểm (tối đa ${NAME_MAX} ký tự)</p>
        <input type="text" maxlength="${NAME_MAX}" autocomplete="off" spellcheck="false" />
        <div class="name-modal__actions">
          <button type="button" data-act="skip">Bỏ qua</button>
          <button type="button" data-act="save" class="primary">Lưu</button>
        </div>
      </div>`;

    const input = overlay.querySelector('input')!;
    input.value = initial;

    const close = (result: string | null): void => {
      overlay.remove();
      resolve(result);
    };
    const save = (): void => {
      const name = sanitizeName(input.value);
      if (!name) { input.focus(); return; }
      close(name);
    };

    overlay.querySelector('[data-act="save"]')!.addEventListener('click', save);
    overlay.querySelector('[data-act="skip"]')!.addEventListener('click', () => close(null));
    input.addEventListener('keydown', (e) => {
      if (e.isComposing) return;               // đang gõ dấu tiếng Việt, không xử lý Enter
      if (e.key === 'Enter') save();
      else if (e.key === 'Escape') close(null);
    });

    document.body.appendChild(overlay);
    setTimeout(() => input.focus(), 0);
  });
}