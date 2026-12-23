# Giải thích từng hàm

Đọc theo thứ tự dưới đây là dễ nhất: từ luật chơi, tới trạng thái ván, rồi tới giao diện.

1. [types.ts](#typests) và [config.ts](#configts): kiểu dữ liệu, hằng số
2. [grid.ts](#gridts): luật chơi
3. [game.ts](#gamets): trạng thái ván chơi
4. [motion.ts](#motionts): dữ liệu cho animation
5. [sound.ts](#soundts): âm thanh
6. [main.ts](#maints): input và giao diện
7. [assertNever.ts](#assertneverts), [style.css](#stylecss), [tests](#tests)

## types.ts

[src/types.ts](../src/types.ts) chỉ có kiểu, không có hàm.

| Kiểu        | Ý nghĩa                                                                                                                              |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| `Grid`      | Mảng hai chiều các số, đọc theo `grid[hàng][cột]`. `0` là ô trống. `readonly` nên không sửa tại chỗ được, muốn đổi phải tạo bàn mới. |
| `Direction` | `'up' \| 'down' \| 'left' \| 'right'`                                                                                                |
| `Status`    | Màn đang hiện: `menu`, `playing`, `paused`, `over` (thua), `won` (vừa đạt 2048)                                                      |
| `GameState` | `status` + `grid` + `score`: đủ để vẽ lại ván chơi                                                                                   |
| `Command`   | Mọi việc người chơi có thể yêu cầu. Riêng `move` kèm thêm `dir`.                                                                     |

## config.ts

[src/config.ts](../src/config.ts) chỉ có hằng số.

| Hằng số            | Giá trị | Dùng để                            |
| ------------------ | ------- | ---------------------------------- |
| `BOARD_SIZE`       | 4       | Số hàng và số cột                  |
| `WIN_VALUE`        | 2048    | Số cần đạt để thắng                |
| `SPAWN_TWO_CHANCE` | 0.9     | Xác suất ô mới là 2, còn lại là 4  |
| `MIN_SWIPE`        | 30      | Vuốt ngắn hơn số px này thì bỏ qua |
| `SOUND_VOLUME`     | 0.5     | Âm lượng, từ 0 đến 1               |

## grid.ts

[src/grid.ts](../src/grid.ts) chứa luật 2048. Tất cả là hàm thuần: nhận bàn cũ, trả bàn mới, không sửa đầu vào.

### `slideLeft(row)`

Trượt và ghép **một hàng** sang trái. Trả về `{ row, score }`.

1. Bỏ hết số 0 để các ô dồn sát nhau.
2. Duyệt từ trái sang. Nếu ô hiện tại bằng ô kế tiếp thì ghi ra số gấp đôi, cộng số đó vào điểm, rồi `i++` để bỏ qua ô kế tiếp. Nếu không thì chép nguyên.
3. Thêm số 0 vào cuối cho đủ độ dài.

Nhờ `i++`, ô vừa ghép không bị ghép thêm lần nữa trong cùng lượt.

| Vào       | Ra        | Điểm |
| --------- | --------- | ---- |
| `2 0 0 2` | `4 0 0 0` | 4    |
| `2 2 2 2` | `4 4 0 0` | 8    |
| `2 2 4 0` | `4 4 0 0` | 4    |

### `flip(g)`

Đảo ngược từng hàng, tức là lật bàn trái sang phải. Phải chép hàng ra bằng `[...r]` trước, vì `reverse()` sửa thẳng vào mảng gốc. Chỉ dùng trong file.

### `transpose(g)`

Đổi hàng thành cột. Chỉ đúng với bàn vuông. Chỉ dùng trong file.

### `move(grid, dir)`

Đi một nước theo hướng bất kỳ, **chưa** sinh ô mới. Trả về `{ grid, score, moved }`.

Hàm này biến mọi hướng thành "sang trái", gọi `slideLeft`, rồi biến ngược lại:

| Hướng   | Trước khi trượt        |
| ------- | ---------------------- |
| `left`  | không làm gì           |
| `right` | `flip`                 |
| `up`    | `transpose`            |
| `down`  | `transpose` rồi `flip` |

Sau khi trượt thì hoàn lại theo thứ tự ngược: `flip` trước, `transpose` sau.

Ví dụ `down`:

```
2 0   transpose   2 2   flip   2 2   slideLeft   4 0   flip   0 4   transpose   0 0
2 0  ──────────>  0 0  ─────>  0 0  ──────────>  0 0  ─────>  0 0  ──────────>  4 0
```

`moved` là `true` nếu có ít nhất một ô khác bàn cũ. Nước đi không làm gì thay đổi sẽ có `moved: false`.

### `spawn(grid, rng = Math.random)`

Đặt thêm một ô mới vào một chỗ trống ngẫu nhiên.

1. Gom tọa độ mọi ô trống.
2. Gọi `rng()` lần một để chọn chỗ. Bàn đầy thì trả lại nguyên bàn cũ.
3. Gọi `rng()` lần hai để chọn giá trị: 2 (90%) hoặc 4 (10%).

`rng` là tham số để test truyền hàm cố định vào, ví dụ `() => 0` luôn ra số 2 ở ô trống đầu tiên.

### `hasWon(g)`

`true` nếu có ô nào từ 2048 trở lên.

### `canMove(g)`

`true` nếu còn đi được. Hàm thử cả bốn hướng bằng `move` và xem có hướng nào `moved` không, nên không cần viết riêng luật "còn ô trống hoặc còn cặp giống nhau".

## game.ts

[src/game.ts](../src/game.ts) chứa class `GameController`, nơi duy nhất thay đổi trạng thái ván chơi. Class không đụng tới DOM.

### Dữ liệu

| Tên        | Ý nghĩa                                                                  |
| ---------- | ------------------------------------------------------------------------ |
| `empty`    | Bàn toàn số 0, dùng làm điểm xuất phát                                   |
| `state`    | Trạng thái hiện tại. Mỗi lần đổi là gán object mới, không sửa object cũ. |
| `past`     | Các state trước mỗi nước đi, mới nhất ở cuối                             |
| `undoUsed` | Ván này đã hoàn tác chưa                                                 |

### `get moves()`

Số nước đã đi, chính là độ dài `past`. Hoàn tác thì số này giảm 1.

### `get canUndo()`

Hoàn tác được khi đủ ba điều kiện: không đang tạm dừng, ván này chưa hoàn tác, và đã đi ít nhất một nước. Giao diện cũng dùng nó để làm mờ nút.

### `dispatch(cmd)`

Cửa vào duy nhất. Lệnh không hợp lệ ở trạng thái hiện tại thì bị bỏ qua và `state` vẫn là **đúng object cũ**. `main.ts` dựa vào điều này để biết có gì thay đổi không.

| Lệnh      | Chạy khi            | Kết quả                                           |
| --------- | ------------------- | ------------------------------------------------- |
| `move`    | `playing`           | Gọi `move(dir)` bên dưới                          |
| `pause`   | `playing`           | Sang `paused`                                     |
| `resume`  | `paused` hoặc `won` | Sang `playing`, hoặc `over` nếu hết nước đi       |
| `restart` | luôn luôn           | Xóa lịch sử, cho hoàn tác lại, tạo bàn mới có 2 ô |
| `undo`    | `canUndo`           | Lấy lại state trước, đánh dấu đã dùng             |

`resume` phải kiểm tra `canMove` vì bàn có thể đã kẹt đúng lúc đạt 2048.

### `private move(dir)`

Xử lý một nước đi:

1. Gọi `move` của `grid.ts`. Không có gì di chuyển thì dừng, không tính lượt.
2. Cất state hiện tại vào `past`.
3. Sinh ô mới.
4. Chọn trạng thái: vừa đạt 2048 thì `won`, còn đi được thì `playing`, không thì `over`.
5. Cộng điểm.

"Vừa đạt" nghĩa là bàn mới có 2048 mà bàn cũ chưa có. Nhờ vậy sau khi bấm "Chơi tiếp", game không báo thắng ở mọi nước đi.

## motion.ts

[src/motion.ts](../src/motion.ts) trả lời câu hỏi: ô này từ đâu tới? `move` chỉ cho ra bàn kết quả, nên file này so hai bàn để suy ra chuyển động.

### Kiểu `Motion`

- `kind`: `slide` (trượt), `merge` (vừa ghép) hoặc `new` (mới sinh)
- `distance`: số ô đã đi qua

### `getMotions(before, after, dir)`

Trả về mảng phẳng dài bằng số ô trên bàn. Phần tử thứ `i` là chuyển động của ô thứ `i`, hoặc `undefined` nếu ô đó trống.

Với mỗi hàng (đi ngang) hoặc cột (đi dọc):

1. `cells`: vị trí các ô, xếp **từ phía bức tường mà ô trượt tới**. Đi phải thì bắt đầu từ mép phải. Nhờ vậy phần còn lại không cần biết hướng.
2. `from`: những chỗ có ô trước khi đi.
3. Duyệt bàn mới, dùng `k` để chỉ vào ô cũ kế tiếp chưa dùng:
   - Đã dùng hết ô cũ mà vẫn gặp ô có số: đó là ô mới sinh.
   - Số mới khác số của ô cũ thứ `k`: đây là ghép, dùng hết hai ô cũ.
   - Giống nhau: ô cũ chỉ trượt, dùng một ô.

Ví dụ đi trái, `0 2 0 4` thành `2 4 0 2`:

| Vị trí | Số    | Kết quả                 |
| ------ | ----- | ----------------------- |
| 0      | 2     | trượt 1 ô (từ vị trí 1) |
| 1      | 4     | trượt 2 ô (từ vị trí 3) |
| 2      | trống | `undefined`             |
| 3      | 2     | ô mới                   |

Khi ghép, `distance` tính theo ô ở **xa hơn** trong hai ô, nên trên màn hình chỉ thấy ô đó chạy vào.

## sound.ts

[src/sound.ts](../src/sound.ts) nạp và phát âm thanh.

- `names`: tên 7 âm thanh, trùng với tên file trong `public/sounds/`. Kiểu `SoundName` sinh ra từ mảng này nên gõ sai tên sẽ lỗi compile.
- `sounds`: mỗi tên ứng với một `Audio`, tạo sẵn khi mở trang để phát không bị trễ.

### `toggleMuted()`

Đảo trạng thái tắt tiếng cho mọi âm thanh và trả về trạng thái mới. Không được lưu lại, tải lại trang là có tiếng.

### `playSound(name)`

Tua về đầu rồi phát. Nhờ tua, đi liên tiếp thật nhanh vẫn nghe tiếng mỗi nước. `.catch(() => {})` bỏ qua lỗi khi trình duyệt chặn phát tiếng; mất tiếng thì game vẫn chạy.

## main.ts

[src/main.ts](../src/main.ts) nối mọi thứ lại: nhận input, gọi `GameController`, phát tiếng, vẽ màn hình.

### Bảng dữ liệu

| Tên     | Ý nghĩa                                                                                                                             |
| ------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `keys`  | Phím nào ra lệnh nào                                                                                                                |
| `views` | Tiêu đề, nút, icon và lệnh của từng màn phủ (`menu`, `paused`, `won`, `over`). Thêm `Status` mới mà quên thêm ở đây sẽ lỗi compile. |
| `steps` | Các mốc 2, 4, 8, … 2048 cho thanh tiến trình                                                                                        |
| `back`  | Hướng ngược với nước đi, để tính vị trí xuất phát của ô                                                                             |

### `loadBest()`

Đọc kỷ lục từ `localStorage`. Trả về 0 nếu chưa có, giá trị hỏng, hoặc trình duyệt chặn lưu trữ.

### `updateBest(n)`

Nếu `n` cao hơn kỷ lục thì cập nhật và lưu lại. Lưu lỗi thì kỷ lục vẫn đúng tới khi đóng trang. Hoàn tác không làm giảm kỷ lục.

### `progressHtml(max)`

Tạo HTML thanh tiến trình. Mốc lớn hơn `max` (ô lớn nhất đang có trên bàn) bị làm mờ bằng class `locked`.

### `cellHtml(n, motion, dir)`

Tạo HTML một ô. Ô trống chỉ có nền. Ô có số kèm thông tin cho CSS:

| Gửi sang CSS                    | Dùng để                                |
| ------------------------------- | -------------------------------------- |
| class `slide` / `merge` / `new` | Chọn animation                         |
| `data-value`                    | Chọn màu                               |
| `--len`                         | Số càng nhiều chữ số thì chữ càng nhỏ  |
| `--dx`, `--dy`                  | Ô bắt đầu chạy từ cách đây bao nhiêu ô |

Ví dụ ô đi trái 2 ô có `--dx: 2`: animation bắt đầu ở bên phải 2 ô rồi chạy về chỗ.

### `render(motions = [], dir)`

Vẽ lại toàn bộ theo `game.state`:

1. Cập nhật điểm, kỷ lục, số nước đi, thanh tiến trình.
2. Tạo lại mọi ô trên bàn. Vì là phần tử mới nên animation tự chạy.
3. Bật/tắt nút Hoàn tác và Dừng.
4. Ghi `data-status` lên `<body>` để CSS đổi bố cục.
5. Nếu không phải đang chơi thì hiện màn phủ theo `views` và focus vào nút, để bấm Enter là tiếp tục.

Không truyền `motions` thì các ô hiện ngay, không animation.

### `soundFor(before, after, cmd)`

Chọn tiếng, theo thứ tự ưu tiên:

| Trường hợp                | Tiếng   |
| ------------------------- | ------- |
| Ván mới                   | `start` |
| Dừng, tiếp tục, hoàn tác  | `click` |
| Đi và thắng               | `win`   |
| Đi và thua                | `lose`  |
| Đi và điểm tăng (có ghép) | `merge` |
| Đi bình thường            | `move`  |

### `dispatch(cmd)`

Mọi input đều đi qua đây:

1. Nhớ state cũ, gửi lệnh cho `game`.
2. State vẫn là object cũ nghĩa là lệnh không có tác dụng. Phát `error` nếu đó là nước đi trong lúc chơi, rồi dừng.
3. Phát tiếng.
4. Vẽ lại: nước đi thì kèm chuyển động, ván mới thì mọi ô hiện ra kiểu `new`, còn lại thì vẽ thường.

### Các bộ lắng nghe sự kiện

- **Nút Hoàn tác, Dừng, Ván mới**: gọi `dispatch` với lệnh tương ứng.
- **Nút tắt tiếng**: gọi `toggleMuted`, đổi icon và `aria-pressed`. Không qua `dispatch` vì không thuộc ván chơi.
- **`keydown`**: bỏ qua khi giữ Ctrl/Alt/Meta để không cướp phím tắt trình duyệt. `Esc` chuyển qua lại giữa dừng và tiếp tục. Phím chữ được đổi về chữ thường nên bật Caps Lock vẫn chơi được. `preventDefault` để phím mũi tên không cuộn trang.
- **`pointerdown`**: ghi lại điểm bắt đầu. `setPointerCapture` giúp vẫn nhận được `pointerup` khi ngón tay hoặc chuột ra ngoài bàn.
- **`pointerup`**: tính quãng đường, bỏ qua nếu dưới `MIN_SWIPE`, rồi chọn hướng theo trục đi xa hơn.

Hai dòng cuối file truyền `BOARD_SIZE` cho CSS và vẽ lần đầu (màn menu).

## assertNever.ts

### `assertNever(x)`

[src/assertNever.ts](../src/assertNever.ts) được gọi ở nhánh `default` trong `GameController.dispatch`. Tham số có kiểu `never`, nên nếu thêm một `Command` mới mà quên viết `case`, TypeScript báo lỗi ngay. Nếu vẫn lọt tới lúc chạy thì nó ném lỗi.

## style.css

[src/style.css](../src/style.css) không có hàm, nhưng có vài chỗ gắn chặt với code:

| Chỗ                      | Việc                                                                         |
| ------------------------ | ---------------------------------------------------------------------------- |
| `[data-status=…]`        | Đổi bố cục theo trạng thái do `render` ghi                                   |
| `.tile[data-value=…]`    | Màu từng số; trên 2048 dùng màu nền tối mặc định                             |
| `@keyframes slide`       | Chạy từ vị trí `--dx`, `--dy` về chỗ                                         |
| `@keyframes pop`         | Ô vừa ghép phồng lên rồi về cỡ cũ                                            |
| `@keyframes appear`      | Ô mới phóng to từ 0                                                          |
| `@keyframes fade`        | Màn phủ hiện dần; khi thắng hoặc thua thì chờ 350 ms cho nước cuối chạy xong |
| `prefers-reduced-motion` | Tắt animation nếu máy bật giảm chuyển động                                   |
| Hai khối `@media` lớn    | Bố cục hai cột khi xoay ngang hoặc màn rộng; màn rộng hiện thêm phần `.wide` |

`2.5cqw` trong `slide` phải khớp với `gap: 2.5%` của `.board`. Đổi khoảng cách thì đổi cả hai.

## tests

| File                                      | Kiểm tra                                                                                    |
| ----------------------------------------- | ------------------------------------------------------------------------------------------- |
| [grid.test.ts](../tests/grid.test.ts)     | Ghép hàng, đi xuống, nước đi vô ích, sinh ô, còn nước đi hay không                          |
| [game.test.ts](../tests/game.test.ts)     | Tạm dừng, thắng rồi chơi tiếp, không báo thắng lại, thua, ván mới, mỗi ván một lần hoàn tác |
| [motion.test.ts](../tests/motion.test.ts) | Trượt, ghép, ô mới; đi phải và đi xuống                                                     |

Test dùng cả bàn 2×2 cho gọn, được vì các hàm lấy kích thước từ chính bàn truyền vào. `main.ts` và `sound.ts` chưa có test.
