<template>
  <form @submit.prevent="addItem">
    <input type="text" v-model="input" placeholder="新增事項" :style="{ outline: inputOutline }" />
    <input type="submit" value="新增" />
  </form>
  <hr />
  <input type="button" value="全部標記為已完成" @click="doneItem(true)" />
  <input type="button" value="全部標記為未完成" @click="doneItem(false)" />
  <br />
  <input type="button" value="顯示全部" @click="filter = 'all'" />
  <input type="button" value="顯示已完成" @click="filter = 'done'" />
  <input type="button" value="顯示未完成" @click="filter = 'undone'" />
  <br />
  <input type="button" value="清除全部" @click="clear('all')" />
  <input type="button" value="清除已完成" @click="clear('done')" />
  <input type="button" value="清除未完成" @click="clear('undone')" />
  <hr />
  <p>目前顯示: {{ filterText }}，共 {{ filterList.length }} 個</p>
  <ul>
    <li v-for="item in filterList" :key="item.id">
      <template v-if="editId === item.id">
        <!-- v-focus 是自訂指令，元素出現時自動 focus -->
        <input
          type="text"
          v-model="editText"
          v-focus
          @keydown.enter="saveEdit(item)"
          @keydown.esc="cancelEdit"
        />
      </template>
      <template v-else>
        <input type="checkbox" v-model="item.done" />
        <span @dblclick="startEdit(item)">
          <del v-if="item.done">{{ item.name }}</del>
          <template v-else>{{ item.name }}</template>
        </span>
        <input type="button" value="x" @click="delItem(item.id)" />
      </template>
    </li>
  </ul>
  <hr />
  <p>點兩下編輯清單文字，ESC 取消編輯</p>
</template>

<script setup>
import { ref, computed, watch } from 'vue'

// 自訂指令：在 script setup 內，v 開頭的變數可以直接當指令用
const vFocus = {
  mounted: (el) => el.focus(),
}

const input = ref('')
// 從 localStorage 讀取資料，沒有就用空陣列
const list = ref(JSON.parse(localStorage.vuelist || '[]'))
// 下一個 id：用目前最大的 id + 1
let id = list.value.length > 0 ? Math.max(...list.value.map((item) => item.id)) + 1 : 1
const filter = ref('all') // all | done | undone
const editId = ref(null)
const editText = ref('')

const addItem = () => {
  if (input.value.length < 2) return

  list.value.push({
    name: input.value,
    done: false,
    id: id++,
  })

  input.value = ''
}

const delItem = (itemId) => {
  list.value = list.value.filter((item) => item.id !== itemId)
}

const doneItem = (value) => {
  list.value.forEach((item) => {
    item.done = value
  })
}

// type: all | done | undone
const clear = (type) => {
  if (type === 'all') {
    list.value = []
  } else if (type === 'done') {
    list.value = list.value.filter((item) => !item.done)
  } else {
    list.value = list.value.filter((item) => item.done)
  }
}

const startEdit = (item) => {
  editId.value = item.id
  editText.value = item.name
}

const cancelEdit = () => {
  editId.value = null
  editText.value = ''
}

const saveEdit = (item) => {
  // 編輯後同樣必須兩個字以上
  if (editText.value.length >= 2) {
    item.name = editText.value
  }
  cancelEdit()
}

const inputOutline = computed(() => {
  if (input.value.length === 0) {
    return '2px solid black'
  } else if (input.value.length < 2) {
    return '2px solid red'
  } else {
    return '2px solid blue'
  }
})

const filterList = computed(() => {
  return list.value.filter((item) => {
    if (filter.value === 'done') return item.done
    if (filter.value === 'undone') return !item.done
    return true
  })
})

const filterText = computed(() => {
  return { all: '全部', done: '已完成', undone: '未完成' }[filter.value]
})

// 資料變更時存進 localStorage，deep: true 才會監聽到陣列內物件的變化
watch(
  list,
  () => {
    localStorage.vuelist = JSON.stringify(list.value)
  },
  { deep: true },
)
</script>
