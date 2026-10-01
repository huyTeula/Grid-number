export const COLS = 20;
export const ROWS = 10;
export const TARGET = 10;            // tổng cần đạt
export const POINTS_PER_CLEAR = 10;
export const ROUND_SECONDS = 180;
export const PLANTED_GROUPS = Math.round(COLS * ROWS * 0.08);   //số nhóm cài sẵn

export const CELL_SIZE = 64;
export const VIEW_WIDTH = 1360;
export const VIEW_HEIGHT = 800;
export const BOARD_X = (VIEW_WIDTH - COLS * CELL_SIZE) / 2;
export const BOARD_Y = 110;   // chừa chỗ phía trên cho HUD (điểm, đồng hồ)

export const LOW_TIME_SECONDS = 30;   // dưới mốc này đồng hồ đổi sang màu đỏ