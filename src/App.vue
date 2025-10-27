<script setup>
// App.vue是整个项目的入口/根组件
// 组件是拥有独立模板（template）、逻辑（script）和样式（style）的可复用vue单元
import { ref } from 'vue';
// 局部注册三个子组件
import TemplateSelector from '@/components/TemplateSelector.vue';
import PhotoCapture from '@/components/PhotoCapture.vue';
import FaceSwap from '@/components/FaceSwap.vue';
import { Picture, Camera, Edit } from '@element-plus/icons-vue';

// 注意sessionStorage读出来的是字符串！！！
const step = ref(sessionStorage.getItem('step') ? parseInt(sessionStorage.getItem('step')) : 0);
// 为什么这里不用去sessionStorage找呢，因为这里仅仅作为能否跳转步骤的判断，如果拍照以后刷新，我们认为用户是想重拍的，那么即使sessionStorage还在，但这里的photo为null，还是跳转不了，符合用户的使用逻辑
const photo = ref(null);
// js中的媒体查询
const isPhone = window.matchMedia('(max-width: 500px)').matches;
// console.log(isPhone)

const formerStep = () => {
  sessionStorage.setItem('step', --step.value);
};

const nextStep = () => {
  sessionStorage.setItem('step', ++step.value);
};
</script>

<template>
  <div id="global-layout">
    <el-container id="step-container">
      <el-aside id="former-area" width="20%">
        <el-button id="former-button" :disabled="step === 0" @click="formerStep">上一步</el-button>
      </el-aside>
      <el-main id="step-area">
        <el-steps id="step" :active="step" :align-center="true">
          <el-step class="steps" title="选择模板" :icon="Picture" />
          <el-step class="steps" title="拍摄照片" :icon="Camera" />
          <el-step class="steps" title="一键换脸" :icon="Edit" />
        </el-steps>
      </el-main>
      <el-aside id="next-area" width="20%">
        <el-button
          id="next-button"
          type="success"
          :disabled="step === 2 || (step === 1 && !photo)"
          @click="nextStep"
          >下一步</el-button
        >
      </el-aside>
    </el-container>

    <el-container id="component-area">
      <!-- 组件使用PascalCase命名法 -->
      <!-- 通过v-if和step配合切换子组件的渲染状态 -->
      <!-- 子组件传递事件后，父组件使用@(v-on)监听，用一个简单的内联箭头函数作为监听器接收参数 -->
      <TemplateSelector v-if="step === 0" :phone="isPhone" />
      <PhotoCapture v-if="step === 1" @taken="(p) => (photo = p)" />
      <FaceSwap v-if="step === 2" :photo="photo" />
    </el-container>
  </div>
</template>

<style scoped>
/* scoped提供样式局部作用域，即父元素样式不会渗透子元素 */

/* 全局布局 */
#global-layout {
  /* 圆角 */
  border-radius: 5px;
}

/* 步骤条容器 */
#step-container {
  /* 底部边框 */
  border-bottom: 1px solid #c0c0c0;
}

/* 返回按钮区域 */
#former-area {
  /* 弹性盒子布局，justify-content水平居中，align-items垂直居中 */
  /* flex布局让容器有能力改变子元素宽度、高度、顺序，以最佳方式填充可用空间，可以用来适配显示设备和屏幕大小 */
  display: flex;
  justify-content: center;
  align-items: center;
}

/* 返回按钮 */
#former-button {
  height: 30%;
  width: 80%;
}

/* 步骤条区域 */
#step-area {
}

/* 步骤条 */
#step {
  width: 100%;
}

/* 步骤文字，由于scoped的防渗透作用，需要使用:deep深度选择器 */
:deep(.el-step__title) {
  font-size: 0.8rem;

  /* 这三个组合，可以得到文字溢出省略的效果 */
  /* white-space：不换行 */
  /* overflow：控制溢出 */
  /* text-overflow：省略 */
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* 前进按钮区域 */
#next-area {
  display: flex;
  justify-content: center;
  align-items: center;
}

/* 前进按钮 */
#next-button {
  height: 30%;
  width: 80%;
}

/* 子组件区域 */
/* #component-area {
  margin-top: 10rem;
} */

/* @media进行媒体查询，如果宽度小于500px则认为是手机，不进行下面的样式调整 */
@media only screen and (min-width: 500px) {
  /* 返回按钮 */
  #former-button {
    height: 50%;
    width: 60%;
    font-size: 1.2rem;
  }

  /* 步骤条区域 */
  #step-area {
  }

  /* 步骤文字，由于scoped的防渗透作用，需要使用:deep深度选择器 */
  :deep(.el-step__title) {
    font-size: 1.2rem;
  }

  /* 前进按钮 */
  #next-button {
    height: 50%;
    width: 60%;
    font-size: 1.2rem;
  }

  /* 子组件区域 */
  #component-area {
    margin-top: 1rem;
  }
}
</style>
