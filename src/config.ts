export const COLS = 25; // số cột trên bảng
export const ROWS = 12; // số hàng trên bảng
export const TARGET = 10;            // tổng cần đạt
export const POINTS_PER_CLEAR = 10;
export const ROUND_SECONDS = 240;  // thời gian chơi mỗi lượt
export const PLANTED_GROUPS = Math.round(COLS * ROWS * 0.06);   //số nhóm cài sẵn

export const CELL_SIZE = 60;
export const VIEW_WIDTH = 1920;
export const VIEW_HEIGHT = 900;
export const BOARD_X = (VIEW_WIDTH - COLS * CELL_SIZE) / 2;
export const BOARD_Y = 110;   // chừa chỗ phía trên cho HUD (điểm, đồng hồ)

export const LOW_TIME_SECONDS = 30;   // dưới mốc này đồng hồ đổi sang màu đỏ
// Font giao diện (menu, HUD, nút, kết quả...) và font mặc định của số trên bảng
export const UI_FONT_NAME = 'UIFont';           
export const UI_FONT_FILE = 'fonts/hud-font.ttf';
export const UI_FONT_FAMILY: string[] = [UI_FONT_NAME, 'Arial', 'sans-serif'];
// Font số trên bảng play
export const DIGIT_FONT_NAME = 'DigitFont';
export const DIGIT_FONT_FILE = 'fonts/grid-font.ttf';
export const DIGIT_FONT_OFFSET = { x: 0, y: -5 };
export const DIGIT_FONT_FAMILY: string[] = [DIGIT_FONT_NAME, 'Arial', 'sans-serif'];