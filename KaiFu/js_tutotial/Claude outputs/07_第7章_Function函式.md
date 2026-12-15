# 第 7 章：Function（函式）

## 學習目標

- 會宣告與呼叫函式。
- 會使用參數接收資料，並使用 `return` 回傳結果。
- 分清楚「印出」與「回傳」的差別。
- 理解區域變數與全域變數的差別。
- 會使用箭頭函式撰寫簡短的函式，並讓函式呼叫其他函式。

## 核心觀念

- **函式**是把一段程式碼取一個名字，之後可以重複呼叫使用。
- **宣告函式**的寫法：

  ```js
  function 函式名稱(參數1, 參數2) {
    // 函式內容
  }
  ```

- **呼叫函式**的寫法：`函式名稱(引數1, 引數2);`
- **參數（parameter）與引數（argument）**：
  - 參數是函式宣告時設定的變數名稱，用來接收資料。
  - 引數是呼叫函式時實際傳入的值。
- **`return`**：把結果回傳給呼叫的地方，同時**立刻結束函式**，`return` 後面的程式不會再執行。如果函式沒有使用 `return`，回傳的結果是 `undefined`。
- **「印出」不等於「回傳」**：
  - `console.log()` 只是把內容顯示在畫面上，別的程式拿不到這個結果。
  - `return` 才是把結果交還給呼叫的地方，讓你可以存進變數或繼續計算。
  - 需要「計算出一個值」的函式，通常使用 `return`；需要「顯示訊息」的函式才會使用 `console.log`。
- **作用域（scope）**：變數能被使用的範圍。
  - **區域變數**：在函式內宣告的變數，只能在函式內使用，函式外無法讀取。
  - **全域變數**：在函式外宣告的變數，函式內可以讀取。
  - 如果函式內宣告了和外面同名的變數，函式內使用的是自己那一個，不會影響外面的變數。
- **箭頭函式**是另一種撰寫函式的寫法：

  ```js
  const 函式名稱 = (參數1, 參數2) => 運算結果;
  ```

  - 如果函式只有一行並直接回傳結果，可以省略大括號與 `return`。
  - 如果函式有多行程式，需要使用大括號 `{}`，並寫上 `return`。
- **函式可以呼叫其他函式**：把複雜的工作拆成小函式，再組合起來使用。

## 簡單範例

不帶參數的函式，以及帶參數、有回傳值的函式：

```js
function sayHello() {
  console.log("你好！");
}

sayHello();   // 呼叫函式
sayHello();   // 可以重複呼叫

function add(a, b) {      // a、b 是參數
  return a + b;           // 把結果回傳
}

let result = add(3, 4);   // 3、4 是引數
console.log(result);      // 7
console.log(add(10, 20)); // 30
```

執行結果：

```text
你好！
你好！
7
30
```

「印出」與「回傳」的差別：

```js
function addPrint(a, b) {
  console.log(a + b);     // 只是印出，沒有回傳
}

function addReturn(a, b) {
  return a + b;           // 回傳結果
}

let r1 = addPrint(1, 2);  // 呼叫時會印出 3
let r2 = addReturn(1, 2); // 呼叫時不會印出，r2 拿到 3

console.log(r1);          // undefined（函式沒有回傳值）
console.log(r2);          // 3
```

執行結果：

```text
3
undefined
3
```

作用域：

```js
let globalMsg = "我是全域變數";

function showMessage() {
  let localMsg = "我是區域變數";
  console.log(globalMsg); // 可以讀到全域變數
  console.log(localMsg);  // 可以讀到區域變數
}

showMessage();
// console.log(localMsg); // 若取消註解執行，會出現錯誤：函式外看不到區域變數
```

執行結果：

```text
我是全域變數
我是區域變數
```

箭頭函式，以及函式呼叫其他函式：

```js
const multiply = (x, y) => x * y;      // 單行箭頭函式
console.log(multiply(6, 7));           // 42

const square = (n) => n * n;

function sumOfSquares(a, b) {
  return square(a) + square(b);        // 呼叫另一個函式
}

console.log(sumOfSquares(3, 4));       // 25（9 + 16）
```

執行結果：

```text
42
25
```

多行的箭頭函式需要大括號與 `return`：

```js
const isAdult = (age) => {
  if (age >= 18) {
    return true;     // return 會立刻結束函式
  }
  return false;
};

console.log(isAdult(20));
console.log(isAdult(10));
```

執行結果：

```text
true
false
```

## 練習題

1. 完成以下兩個函式，並各自呼叫：
   1. 寫一個函式 `sayGoodMorning()`，呼叫它時會印出「早安！」。請呼叫這個函式兩次。
   2. 寫一個函式 `greet(name)`，接收一個名字參數，印出「你好，名字！」（把名字放進去）。呼叫時分別傳入兩個不同的名字。

   **預期輸出：**（名字為小明、小華時）

   ```text
   早安！
   早安！
   你好，小明！
   你好，小華！
   ```

2. 完成以下兩個函式，並分別呼叫它們，印出結果：
   1. 使用一般函式寫 `square(n)`，使用 `return` 回傳 `n` 的平方。
   2. 使用箭頭函式寫 `cube(n)`，回傳 `n` 的立方。

   **預期輸出：**（呼叫 `square(5)` 與 `cube(3)` 時）

   ```text
   25
   27
   ```

3. 作用域實驗：在函式 `test()` 內宣告 `let y = 5;`，然後在函式外嘗試印出 `y`。觀察錯誤訊息，並修正程式，讓它可以正常執行（提示：思考 `y` 應該放在哪裡才能被印出）。

   **預期錯誤訊息：**

   ```text
   ReferenceError: y is not defined
   ```

4. **預測輸出：** 執行以下程式前，先預測兩行會印出什麼，再實際執行比對。

   ```js
   let x = 10;

   function change() {
     let x = 20;
     console.log(x);
   }

   change();
   console.log(x);
   ```

5. 寫一個函式 `sumTo(n)`，使用 `for` 迴圈計算從 1 到 `n` 的總和，並使用 `return` 回傳結果。分別呼叫 `sumTo(10)` 與 `sumTo(100)`，印出兩個結果。

   **預期輸出：**

   ```text
   55
   5050
   ```
