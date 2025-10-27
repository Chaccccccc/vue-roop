import axios from 'axios';
import { ElMessage } from 'element-plus';

// 创建axios实例并配置
const swapService = axios.create({
  baseURL: 'http://localhost:5000/api', // 基础API地址
  timeout: 60000, // 超时时间
  // 请求头
  headers: {
    'Content-Type': 'multipart/form-data',
  },
  // 指定响应数据中包含的数据类型
  responseType: 'blob',
});

// 请求拦截器
swapService.interceptors.request.use(
  (config) => {
    // 在发送请求前做什么
    return config;
  },
  (err) => {
    // 对请求错误做些什么
    return Promise.reject(err);
  },
);

// 响应拦截器
swapService.interceptors.response.use(
  (resp) => {
    // 在2xx范围内的状态码都会触发该函数
    // 对响应数据做什么
    ElMessage.success('换脸成功');
    return URL.createObjectURL(resp.data);
  },
  (err) => {
    // 对响应错误做点什么，例如处理HTTP状态码错误
    if (err.response) {
      switch (err.response.status) {
        case 401:
          ElMessage.error('未授权，请登录');
          // 可跳转到登录页
          break;
        case 403:
          ElMessage.error('拒绝访问');
          break;
        case 404:
          ElMessage.error('请求的资源不存在');
          break;
        case 500:
          ElMessage.error('服务器内部错误');
          break;
        default:
          ElMessage.error(`请求错误: ${err.response.status}`);
      }
    } else {
      ElMessage.error('网络错误，请检查您的连接');
    }
    return Promise.reject(err);
  },
);

// 把数据打包成表单POST给后端
export const postSwapRequest = (templateID, photoBlob, faceDistance, blendRatio) => {
  const form = new FormData();
  form.append('templateID', templateID);
  form.append('photo', photoBlob, 'photo.png');
  form.append('faceDistance', faceDistance);
  form.append('blendRatio', blendRatio);

  return swapService.post('/swap', form);
};
