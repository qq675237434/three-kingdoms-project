#!/usr/bin/env python3
"""
三国战记 v3.0 - 图片资源生成器
使用 PIL 创建占位图片资源
"""

from PIL import Image, ImageDraw, ImageFont
import os

# 基础目录
BASE_DIR = os.path.dirname(os.path.abspath(__file__))

def create_character_placeholder(filename, color, character_name):
    """创建角色立绘占位图"""
    img = Image.new('RGBA', (512, 768), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    
    # 绘制角色轮廓
    draw.ellipse([156, 100, 356, 600], fill=color + (200,))
    draw.rectangle([200, 600, 312, 768], fill=color + (180,))
    
    # 添加文字
    try:
        font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 32)
    except:
        font = ImageFont.load_default()
    
    draw.text((256, 400), character_name, fill=(255, 255, 255, 255), anchor="mm", font=font)
    draw.text((256, 450), "512x768", fill=(200, 200, 200, 255), anchor="mm", font=font)
    
    img.save(os.path.join(BASE_DIR, 'characters', filename), 'PNG')
    print(f"✓ 生成：characters/{filename}")

def create_background_placeholder(filename, color, bg_name):
    """创建场景背景占位图"""
    img = Image.new('RGBA', (800, 600), color + (255,))
    draw = ImageDraw.Draw(img)
    
    # 绘制简单背景元素
    draw.rectangle([0, 400, 800, 600], fill=(50, 50, 50, 255))
    draw.rectangle([300, 200, 500, 400], fill=(80, 80, 80, 255))
    
    try:
        font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 40)
    except:
        font = ImageFont.load_default()
    
    draw.text((400, 300), bg_name, fill=(255, 255, 255, 255), anchor="mm", font=font)
    draw.text((400, 350), "800x600", fill=(200, 200, 200, 255), anchor="mm", font=font)
    
    img.save(os.path.join(BASE_DIR, 'backgrounds', filename), 'PNG')
    print(f"✓ 生成：backgrounds/{filename}")

def create_ui_placeholder(filename, color, size, ui_name):
    """创建 UI 元素占位图"""
    img = Image.new('RGBA', size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    
    if 'button' in filename:
        draw.rounded_rectangle([0, 0, size[0], size[1]], radius=10, fill=color + (255,))
    elif 'icon' in filename:
        draw.ellipse([5, 5, size[0]-5, size[1]-5], fill=color + (255,))
    elif 'frame' in filename:
        draw.rectangle([0, 0, size[0], size[1]], outline=color + (255,), width=5)
    
    try:
        font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 20)
    except:
        font = ImageFont.load_default()
    
    draw.text((size[0]//2, size[1]//2), ui_name, fill=(255, 255, 255, 255), anchor="mm", font=font)
    
    img.save(os.path.join(BASE_DIR, 'ui', filename), 'PNG')
    print(f"✓ 生成：ui/{filename}")

def create_effect_placeholder(filename, color, effect_name):
    """创建特效占位图"""
    img = Image.new('RGBA', (512, 512), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    
    # 绘制特效形状
    if 'blade' in filename:
        draw.arc([50, 200, 462, 400], 0, 180, fill=color + (255,), width=20)
    elif 'spark' in filename or 'hit' in filename:
        draw.polygon([(256, 50), (300, 200), (450, 250), (300, 300), (256, 450), 
                     (212, 300), (62, 250), (212, 200)], fill=color + (255,))
    elif 'skill' in filename:
        draw.circle((256, 256), 150, fill=color + (150,))
        draw.circle((256, 256), 100, fill=color + (200,))
        draw.circle((256, 256), 50, fill=color + (255,))
    
    try:
        font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 24)
    except:
        font = ImageFont.load_default()
    
    draw.text((256, 450), effect_name, fill=(255, 255, 255, 255), anchor="mm", font=font)
    
    img.save(os.path.join(BASE_DIR, 'effects', filename), 'PNG')
    print(f"✓ 生成：effects/{filename}")

if __name__ == '__main__':
    print("🎨 开始生成三国战记 v3.0 图片资源...\n")
    
    # 角色立绘
    print("【角色立绘】")
    create_character_placeholder('guanyu.png', (200, 50, 50), '关羽')
    create_character_placeholder('zhangfei.png', (50, 50, 50), '张飞')
    create_character_placeholder('zhaoyun.png', (200, 200, 200), '赵云')
    
    # 场景背景
    print("\n【场景背景】")
    create_background_placeholder('zhuojun.png', (139, 119, 101), '涿郡战场')
    create_background_placeholder('hulaoguan.png', (100, 100, 150), '虎牢关')
    create_background_placeholder('chibi.png', (200, 100, 50), '赤壁战场')
    
    # UI 元素 - 按钮
    print("\n【UI 元素 - 按钮】")
    create_ui_placeholder('button_start.png', (255, 215, 0), (300, 100), '开始')
    create_ui_placeholder('button_skill.png', (100, 149, 237), (100, 100), '技能')
    create_ui_placeholder('button_item.png', (50, 205, 50), (100, 100), '道具')
    
    # UI 元素 - 图标
    print("\n【UI 元素 - 图标】")
    create_ui_placeholder('icon_attack.png', (255, 69, 0), (64, 64), '攻')
    create_ui_placeholder('icon_skill.png', (138, 43, 226), (64, 64), '技')
    create_ui_placeholder('icon_item.png', (255, 165, 0), (64, 64), '物')
    
    # UI 元素 - 边框
    print("\n【UI 元素 - 边框】")
    create_ui_placeholder('frame_character.png', (255, 215, 0), (200, 300), '角色框')
    create_ui_placeholder('frame_health.png', (220, 20, 60), (300, 50), '血条框')
    create_ui_placeholder('frame_interface.png', (218, 165, 32), (800, 600), '界面框')
    
    # 特效素材
    print("\n【特效素材】")
    create_effect_placeholder('blade_cyan.png', (0, 255, 255), '刀光 - 青')
    create_effect_placeholder('blade_white.png', (255, 255, 255), '刀光 - 白')
    create_effect_placeholder('blade_red.png', (255, 0, 0), '刀光 - 红')
    create_effect_placeholder('hit_spark.png', (255, 255, 0), '火花')
    create_effect_placeholder('hit_shockwave.png', (255, 255, 255), '冲击波')
    create_effect_placeholder('hit_number.png', (255, 69, 0), '数字')
    create_effect_placeholder('skill_dragon.png', (0, 100, 200), '龙形刀光')
    create_effect_placeholder('skill_fire.png', (255, 69, 0), '火焰爆炸')
    create_effect_placeholder('skill_lightning.png', (255, 255, 0), '雷电链')
    
    print("\n✅ 所有占位图片资源生成完成！")
    print("\n📝 提示：这些是占位图片，请使用混元大模型或其他 AI 绘图工具")
    print("   根据文档中的提示词生成精美游戏图片后替换这些文件。")
