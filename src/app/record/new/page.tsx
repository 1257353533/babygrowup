"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';

export default function NewRecordPage() {
  const [content, setContent] = useState('');
  const [image, setImage] = useState<File | null>(null);
  const [eventTime, setEventTime] = useState(new Date().toISOString().slice(0, 16));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const router = useRouter();

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      // 获取会话信息
      const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
      console.log('会话信息:', sessionData, sessionError);

      // 获取当前用户信息
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      console.log('用户信息:', user, authError);

      if (authError || !user) {
        console.error('用户未登录:', authError);
        throw new Error('请先登录');
      }

      console.log('当前用户 ID:', user.id);

      let mediaUrl: string | null = null;

      // 如果有图片，上传到 Supabase Storage
      if (image) {
        try {
          // 生成简单的文件名
          const fileName = `image_${Date.now()}.${image.name.split('.').pop()}`;
          console.log('准备上传图片:', fileName);
          
          // 上传图片
          const { error: uploadError } = await supabase
            .storage
            .from('records-media')
            .upload(fileName, image, {
              cacheControl: '3600',
              upsert: false
            });

          if (uploadError) {
            console.error('上传图片失败:', uploadError);
            throw uploadError;
          }

          // 获取公开 URL
          const { data: urlData } = supabase
            .storage
            .from('records-media')
            .getPublicUrl(fileName);

          mediaUrl = urlData.publicUrl;
          console.log('图片上传成功:', mediaUrl);
        } catch (uploadError) {
          console.error('图片处理失败:', uploadError);
          throw uploadError;
        }
      }

      // 插入记录到数据库（简化版本，不依赖 user_id 字段）
      console.log('准备插入记录:', {
        type: image ? 'image' : 'text',
        content,
        media_url: mediaUrl,
        event_time: new Date(eventTime)
      });

      const { error: insertError } = await supabase
        .from('records')
        .insert({
          type: image ? 'image' : 'text',
          content,
          media_url: mediaUrl,
          event_time: new Date(eventTime)
        });

      if (insertError) {
        console.error('插入记录失败:', insertError);
        throw insertError;
      }

      setSuccess('记录保存成功！');
      
      // 清空表单
      setContent('');
      setImage(null);
      
      // 延迟跳转回首页
      setTimeout(() => {
        router.push('/');
      }, 1000);

    } catch (err: any) {
      console.error('保存失败:', err);
      setError(err.message || '保存失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-md">
        <h1 className="text-2xl font-bold mb-6 text-center">新建记录</h1>
        
        {error && (
          <div className="mb-4 p-3 bg-red-100 text-red-700 rounded">
            {error}
          </div>
        )}
        
        {success && (
          <div className="mb-4 p-3 bg-green-100 text-green-700 rounded">
            {success}
          </div>
        )}
        
        <form onSubmit={handleSave}>
          <div className="mb-4">
            <label htmlFor="content" className="block text-sm font-medium text-gray-700 mb-2">
              记录内容
            </label>
            <textarea
              id="content"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="请输入记录内容..."
              rows={6}
              required
            />
          </div>
          
          <div className="mb-4">
            <label htmlFor="image" className="block text-sm font-medium text-gray-700 mb-2">
              上传图片（可选）
            </label>
            <input
              type="file"
              id="image"
              accept="image/*"
              onChange={(e) => {
                if (e.target.files && e.target.files[0]) {
                  setImage(e.target.files[0]);
                  console.log('选择的图片:', e.target.files[0]);
                }
              }}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {image && (
              <p className="text-sm text-gray-500 mt-1">
                已选择：{image.name}
              </p>
            )}
          </div>
          
          <div className="mb-4">
            <label htmlFor="eventTime" className="block text-sm font-medium text-gray-700 mb-2">
              事件时间
            </label>
            <input
              type="datetime-local"
              id="eventTime"
              value={eventTime}
              onChange={(e) => setEventTime(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
          
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-500 text-white py-2 px-4 rounded-md hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50 disabled:bg-gray-400"
          >
            {loading ? '保存中...' : '保存'}
          </button>
        </form>
      </div>
    </div>
  );
}