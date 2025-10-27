<template>
  <div id="swap-layout">
    <el-container id="swap-container">
      <el-main id="swap-area">
        <el-image
          id="swap-img"
          v-if="result"
          :src="result"
          fit="contain"
          style="max-width: 400px"
        />
        <div id="swap-idle" v-else>
          <el-icon><icon-picture /></el-icon>
        </div>
      </el-main>

      <el-footer id="config-area">
        <el-card id="config-card">
          <el-row :gutter="20">
            <el-col id="slider-area" :span="18">
              <div class="slider-div">
                <span class="config-text" title="人脸相似度">人脸相似度</span>
                <el-slider class="slider" v-model="faceDistance" :min="0" :max="100" />
              </div>
              <div class="slider-div">
                <span class="config-text" title="混合比例">混合比例</span>
                <el-slider class="slider" v-model="blendRatio" :min="0" :max="100" />
              </div>
            </el-col>
            <el-col id="button-area" :span="6">
              <el-button id="button" type="success" @click="swap" :loading="loading">
                {{ loading ? '处理中...' : '一键换脸' }}
              </el-button>
            </el-col>
          </el-row>
        </el-card>
      </el-footer>
    </el-container>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { ElMessage } from 'element-plus';
import { useTemplateStore } from '@/stores/template';
import { postSwapRequest } from '@/services/swapService';
import { Picture as IconPicture } from '@element-plus/icons-vue';
import { getImage } from '@/utils/imageSessionStore';

const props = defineProps(['photo']);

const template = useTemplateStore();
const faceDistance = ref(65);
const blendRatio = ref(65);
const result = ref(null);
const loading = ref(false);

const swap = async () => {
  if (!props.photo && !sessionStorage.getItem('photo')) {
    ElMessage.warning('请先拍摄照片');
    return;
  }

  loading.value = true;
  try {
    result.value = await postSwapRequest(
      template.templateID,
      props.photo ?? getImage('photo'),
      faceDistance.value,
      blendRatio.value,
    );
    // 已经在axios那边实现了
    // ElMessage.success('换脸成功！');
  } catch (err) {
    ElMessage.error('换脸失败: ' + err.message);
  } finally {
    loading.value = false;
  }
};
</script>

<style scoped>
#swap-layout {
  width: 100%;
}

#swap-container {
}

#swap-area {
  height: 30rem;
  display: flex;
  justify-content: center;
  align-items: center;
}

#swap-idle {
  font-size: 10rem;
  color: #ccc;
}

#config-area {
}

#config-card {
}

#slider-area {
}

.slider-div {
  /* max-width: 600px; */
  display: flex;
  justify-content: center;
  align-items: center;
}

.config-text {
  text-align: center;
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.slider {
  flex: 0 1 70%;
}

#button-area {
  display: flex;
  justify-content: center;
  align-items: center;
}

#button {
  height: 100%;
  width: 100%;
}

@media only screen and (min-width: 500px) {
  #swap-area {
    height: 60rem;
  }

  .config-text {
    font-size: 1.2rem;
  }

  .slider {
    flex: 0 1 85%;
    margin-right: 2rem;
  }

  #button {
    font-size: 2rem;
  }
}
</style>
