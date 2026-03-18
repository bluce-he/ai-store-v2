import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // 允许占位图与 Supabase Storage 图片域名
    domains: [
      "placehold.co",
      // 如果你的 Supabase 项目域名是 abc.supabase.co，请把下面这一行改成 "abc.supabase.co"
      // 暂时先加一个占位，后续你可以按实际项目名修改
    ],
  },
};

export default nextConfig;
