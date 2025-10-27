<template>
  <div id="photo-layout">
    <el-container id="photo-container">
      <el-header id="list-area">
        <el-select
          id="list"
          v-model="selectedCameraIndex"
          placeholder="Select"
          @change="handleCameraSwitch"
        >
          <el-option
            v-for="(cam, index) in cameraList"
            :key="cam.deviceId"
            :label="cam.label"
            :value="index"
            :disabled="cameraState !== 'ready'"
          />
        </el-select>
        <el-button id="refresh" type="info" :icon="Refresh" @click="refreshCameraList" circle />
      </el-header>

      <el-main id="camera-area">
        <!-- Canvas用于截图 -->
        <canvas ref="canvasRef" style="display: none">您的浏览器不兼容canvas元素</canvas>

        <!-- 加载状态 -->
        <div
          id="loading"
          v-show="cameraState === 'loading' || cameraState === 'idle'"
          v-loading="cameraState === 'loading' || cameraState === 'idle'"
        ></div>

        <!-- 视频流显示 -->
        <video id="video" v-show="cameraState === 'ready' && !photo" ref="videoRef" autoplay>
          您的浏览器不兼容video元素
        </video>

        <!-- 拍摄的照片 -->
        <el-image id="photo" v-show="photo" :src="photo" fit="cover" />
      </el-main>

      <el-footer id="button-area">
        <el-button
          id="button"
          :type="photo ? 'primary' : 'danger'"
          :icon="photo ? Refresh : undefined"
          @click="handleTakePhoto"
          circle
        />
      </el-footer>
    </el-container>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue';
import { ElMessage } from 'element-plus';
import { Refresh } from '@element-plus/icons-vue';
import { storeImage } from '@/utils/imageSessionStore';

const emit = defineEmits(['taken']);

// ========== 状态管理 ==========

// 摄像头状态：idle | loading | ready | error
const cameraState = ref('idle'); // 'idle' | 'loading' | 'ready' | 'error'

// 摄像头列表
const cameraList = ref([]);
const selectedCameraIndex = ref(0);

// 媒体流引用
const streamRef = ref(null);

// 照片数据（base64 URL）
const photo = ref(null);

// DOM 引用
const canvasRef = ref(null);
const videoRef = ref(null);

// ========== 核心方法：设备管理 ==========

/**
 * 获取摄像头设备列表
 */
async function refreshCameraList() {
  if (!navigator.mediaDevices) return;

  try {
    const devices = await navigator.mediaDevices.enumerateDevices();
    cameraList.value = devices.filter((device) => device.kind === 'videoinput');
  } catch (error) {
    console.error('获取设备列表失败:', error);
  }
}

/**
 * 停止媒体流
 */
function stopStream() {
  if (!streamRef.value) return;

  streamRef.value.getTracks().forEach((track) => track.stop());
  streamRef.value = null;

  if (videoRef.value) {
    videoRef.value.srcObject = null;
  }
}

/**
 * 启动摄像头流
 */
async function startCamera() {
  // 如果已在运行，先停止
  stopStream();

  cameraState.value = 'loading';

  if (!navigator.mediaDevices) {
    cameraState.value = 'error';
    ElMessage.error({
      message: '该浏览器或所处环境不支持开启摄像头，请更换最新版Chrome浏览器',
      duration: 3000,
    });
    return;
  }

  try {
    // 获取选中的摄像头ID
    const cameraId = cameraList.value[selectedCameraIndex.value]?.deviceId;

    // 请求媒体流
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: false,
      video: cameraId ? { deviceId: cameraId } : true,
    });

    // 保存流引用
    streamRef.value = stream;

    // 将流绑定到video元素
    if (videoRef.value) {
      videoRef.value.srcObject = stream;
      await videoRef.value.play();
    }

    cameraState.value = 'ready';
  } catch (error) {
    cameraState.value = 'error';
    handleCameraError(error);
  }
}

/**
 * 处理摄像头错误
 */
function handleCameraError(error) {
  let message = '摄像头开启失败：';

  if (error.message.includes('Requested device not found')) {
    message += '未找到摄像头，请检查摄像头连接状态';
  } else if (error.message.includes('Permission denied')) {
    message += '用户拒绝了摄像头权限，请允许浏览器使用摄像头';
  } else {
    message += error.message;
  }

  ElMessage.warning({ message, duration: 3000 });
  console.error('摄像头开启失败:', error);
}

/**
 * 切换摄像头
 */
async function handleCameraSwitch() {
  await startCamera();
}

// ========== 核心方法：拍照功能 ==========

/**
 * 拍照主函数
 */
function handleTakePhoto() {
  // 如果已拍照，重新启动摄像头
  if (photo.value) {
    photo.value = null;
    emit('taken', null);
    startCamera();
    return;
  }

  // 拍照
  capturePhoto();
}

/**
 * 从视频流中截图
 */
function capturePhoto() {
  if (!videoRef.value || !canvasRef.value) return;

  const video = videoRef.value;
  const canvas = canvasRef.value;

  // 设置画布尺寸与视频一致
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;

  // 绘制当前视频帧到画布
  const ctx = canvas.getContext('2d');
  ctx.drawImage(video, 0, 0);

  // 生成 base64 URL并存储到sessionStorage（用于显示）
  const dataURL = canvas.toDataURL('image/png');
  photo.value = dataURL;
  storeImage('photo', dataURL);

  // 停止流（拍照后不再显示视频）
  stopStream();

  // 生成 Blob（用于传输给父组件）
  canvas.toBlob((blob) => {
    if (blob) {
      emit('taken', blob);
    }
  }, 'image/png');
}

// ========== 生命周期 ==========

onMounted(async () => {
  await refreshCameraList();
  await startCamera();
});

onBeforeUnmount(() => {
  stopStream();
});
</script>

<style scoped>
#photo-layout {
  width: 100%;
}

#photo-container {
}

#list-area {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 1rem;
}

#refresh {
}

#camera-area {
  display: flex;
  justify-content: center;
  align-items: center;
}

#loading {
  height: 35rem;
  width: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
}

#loading-icon {
  font-size: 10rem;
}

#video {
  height: 35rem;
  /* cover填满盒子后，将多出来的部分hidden掉，防止出现滚动条 */
  object-fit: cover;
  overflow: hidden;
}

#photo {
  height: 35rem;
  object-fit: cover;
  overflow: hidden;
}

@media only screen and (min-width: 500px) {
  #loading {
    height: 60rem;
  }

  #video {
    height: 60rem;
  }

  #photo {
    height: 60rem;
  }
}

#button-area {
  display: flex;
  justify-content: center;
  align-items: center;
}

#button {
  height: 3rem;
  width: 3rem;
}
</style>
