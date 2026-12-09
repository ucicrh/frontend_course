<template>
  <div id="menu">
    <div>社團介紹</div>
    <table>
      <tbody>
        <tr>
          <td @click="page = 'guitar'">吉他社</td>
        </tr>
        <tr>
          <td>熱舞社</td>
        </tr>
        <tr>
          <td>棒球社</td>
        </tr>
        <tr>
          <td>羽球社</td>
        </tr>
        <tr>
          <td>足球社</td>
        </tr>
        <tr>
          <td>童軍社</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup>
import { usePage } from '@/composables/page'

const { page } = usePage()
</script>

<style scoped>
#menu {
  width: 215px;
  height: calc(768px - 65px - 20px - 25px);
  text-align: center;
}
#menu div {
  font-family: '標楷體';
  font-size: 24px;
  color: #ff00ff;
  font-weight: 500;
  text-align: center;
  border-bottom: 1px solid black;
  display: inline-block;
}

#menu td {
  width: 215px;
  height: 40px;
  text-align: center;
  font-family: '標楷體';
  font-size: 16px;
  color: #000;
  background: url('@/assets/menu1.png') no-repeat center;
  cursor: pointer;
}

#menu td:hover {
  background: url('@/assets/menu2.png') no-repeat center;
}
</style>
