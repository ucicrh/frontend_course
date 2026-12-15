# JavaScript 陣列常用語法

## 1. 創建陣列

```javascript
// 使用 Array 构造函数
let arr1 = new Array(1, 2, 3)

// 使用字面量表示法
let arr2 = [1, 2, 3]
```

## 2. 存取陣列元素

```javascript
let arr = [10, 20, 30]

// 存取元素
console.log(arr[0]) // 10
console.log(arr[1]) // 20
console.log(arr[2]) // 30
```

## 3. 陣列的長度

```javascript
let arr = [1, 2, 3, 4, 5]

// 獲取陣列長度
console.log(arr.length) // 5
```

## 4. 常用陣列方法

### `push()` - 在陣列末尾新增元素

```javascript
let arr = [1, 2, 3]
arr.push(4) // 返回新的長度
console.log(arr) // [1, 2, 3, 4]
```

### `pop()` - 移除陣列末尾的元素

```javascript
let arr = [1, 2, 3]
arr.pop() // 返回被移除的元素
console.log(arr) // [1, 2]
```

### `shift()` - 移除陣列的第一個元素

```javascript
let arr = [1, 2, 3]
arr.shift() // 返回被移除的元素
console.log(arr) // [2, 3]
```

### `unshift()` - 在陣列開頭添加元素

```javascript
let arr = [1, 2, 3]
arr.unshift(0) // 返回新的長度
console.log(arr) // [0, 1, 2, 3]
```

### `concat()` - 合併陣列

```javascript
let arr1 = [1, 2]
let arr2 = [3, 4]
let result = arr1.concat(arr2)
console.log(result) // [1, 2, 3, 4]
```

### `slice()` - 提取陣列的一部分（不修改原陣列）

```javascript
let arr = [1, 2, 3, 4, 5]
let sliced = arr.slice(1, 3) // 提取從索引 1 到 2 的元素
console.log(sliced) // [2, 3]
```

### `splice()` - 在指定位置新增、刪除或替換元素

```javascript
let arr = [1, 2, 3, 4, 5]
// 從索引 2 開始，刪除 2 個元素
arr.splice(2, 2)
console.log(arr) // [1, 2, 5]
```

### `forEach()` - 遍歷陣列中的每個元素

```javascript
let arr = [1, 2, 3]
arr.forEach((element, index) => {
	console.log(index, element)
})
// Output:
// 0 1
// 1 2
// 2 3
```

### `map()` - 創建一個新陣列，包含每個元素調用函數的返回值

```javascript
let arr = [1, 2, 3]
let squared = arr.map((x) => x * x)
console.log(squared) // [1, 4, 9]
```

### `filter()` - 創建一個新陣列，包含通過條件測試的所有元素

```javascript
let arr = [1, 2, 3, 4, 5]
let evenNumbers = arr.filter((x) => x % 2 === 0)
console.log(evenNumbers) // [2, 4]
```

### `reduce()` - 對陣列中的所有元素進行累積計算

```javascript
let arr = [1, 2, 3, 4]
let sum = arr.reduce((accumulator, currentValue) => accumulator + currentValue, 0)
console.log(sum) // 10
```

### `find()` - 返回陣列中符合條件的第一個元素

```javascript
let arr = [5, 10, 15, 20]
let found = arr.find((x) => x > 10)
console.log(found) // 15
```

### `includes()` - 判斷陣列是否包含某個元素

```javascript
let arr = [1, 2, 3]
console.log(arr.includes(2)) // true
console.log(arr.includes(4)) // false
```

### `indexOf()` - 返回元素在陣列中的索引位置（找不到返回 -1）

```javascript
let arr = [10, 20, 30]
console.log(arr.indexOf(20)) // 1
console.log(arr.indexOf(40)) // -1
```

## 5. 陣列的排序

### `sort()` - 排序陣列

```javascript
let arr = [30, 10, 50, 20]
arr.sort((a, b) => a - b) // 升序排序
console.log(arr) // [10, 20, 30, 50]
```

### `reverse()` - 反轉陣列

```javascript
let arr = [1, 2, 3]
arr.reverse()
console.log(arr) // [3, 2, 1]
```

## 6. 應用實例

### 陣列去重

```javascript
let arr = [1, 2, 2, 3, 4, 4, 5]
let uniqueArr = [...new Set(arr)]
console.log(uniqueArr) // [1, 2, 3, 4, 5]
```

### 判斷陣列是否為空

```javascript
let arr = []
console.log(arr.length === 0) // true

let arr2 = [1, 2, 3]
console.log(arr2.length === 0) // false
```
