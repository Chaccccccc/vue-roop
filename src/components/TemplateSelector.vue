<template>
  <div style="width: 100%">
    <!-- 当选择的模板改变时，通过emit发送给App.vue -->
    <!-- $event应该是原生事件参数的意思 -->
    <!-- change事件有两个参数， 一个是新幻灯片的索引，另一个是旧幻灯片的索引 -->
    <el-carousel
      :autoplay="false"
      :height="props.phone ? '45rem' : '70rem'"
      indicator-position="none"
      @change="handleChange"
    >
      <el-carousel-item v-for="img in imgs" :key="img">
        <!-- fit同原生object-fit，指定内容如何适应框，contain将保持宽高比，并尽可能填充盒子（不裁剪） -->
        <!-- cover：保持宽高比的同时填充整个内容框（一定会填充满），如果内容框的宽高比与对象不相同，对象将被裁剪 -->
        <!-- fill：拉伸填充 -->
        <!-- none：不做尺寸上的修改 -->
        <!-- scale-down：与none或contain中的一个相同，取决于哪个更小 -->
        <el-image :src="img" fit="contain" style="width: 100%; height: 100%" />
      </el-carousel-item>
    </el-carousel>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useTemplateStore } from '@/stores/template';

const props = defineProps(['phone']);

const imgs = ref([]);

const template = useTemplateStore();
const handleChange = (curr) => {
  template.templateID = curr;
  sessionStorage.setItem('templateID', curr);
};

onMounted(async () => {
  // import.meta.glob进行动态导入，导入的是模板文件夹的所有文件，获得一个模块路径到URL的映射对象，默认懒加载
  // 主流的两种动态导入方法：
  // 1. new URL(url, import.meta.url) 这种方法不支持变量，否则会在vite打包后改变url从而找不到资源
  // 2. import.meta.glob(pattern)
  const files = import.meta.glob('@/assets/templates/*');
  const list = [];
  for (const path in files) {
    // 正则表达式忽略大小写匹配图片后缀，如果匹配成功，加载文件
    if (/\.(png|jpg|jpeg)$/i.test(path)) {
      const mod = await files[path]();
      list.push(mod.default);
    }
  }
  imgs.value = list;
});
</script>

<style>
/* 这里没有scoped，所以父元素的属性可以直接渗透到子元素 */
.el-carousel button {
  font-size: 2rem;
}

/* 按钮svg的大小貌似是element-plus动态计算得出的，不好改 */
</style>
