<template>
  <div id="app">
    <BudgetList />
  </div>
</template>

<script>
import BudgetList from './components/BudgetList.vue'

export default {
  name: 'App',
  components: {
    BudgetList
  }
}
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html, body, #app {
  height: 100%;
  width: 100%;
  overflow: hidden;
}

#app {
  font-family: 'Helvetica Neue', Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  background-color: #f0f2f5;
}
</style>