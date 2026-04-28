#!/usr/bin/env python3
"""
端到端集成测试 - 模拟完整业务流程
"""
import requests
import json
import sys

API_BASE = "http://localhost:8000"


def print_section(title):
    print(f"\n{'='*60}")
    print(f"  {title}")
    print('='*60)


def test_end_to_end():
    print("\n🚀 开始端到端集成测试...")
    
    session_id = None
    
    # 1. 创建读书会
    print_section("步骤 1: 创建读书会")
    create_data = {
        "book_title": "《原则》",
        "start_time": "2026-05-10T19:30:00",
        "host_name": "王老师"
    }
    print(f"请求数据: {json.dumps(create_data, ensure_ascii=False, indent=2)}")
    
    response = requests.post(f"{API_BASE}/api/sessions", json=create_data)
    print(f"状态码: {response.status_code}")
    print(f"响应数据: {json.dumps(response.json(), ensure_ascii=False, indent=2)}")
    
    assert response.status_code == 200, "创建读书会失败"
    session_id = response.json()["id"]
    print(f"✅ 读书会创建成功，ID: {session_id}")
    
    # 2. 查看读书会列表
    print_section("步骤 2: 查看读书会列表")
    response = requests.get(f"{API_BASE}/api/sessions")
    print(f"状态码: {response.status_code}")
    sessions = response.json()
    print(f"读书会数量: {len(sessions)}")
    
    assert len(sessions) == 1, "读书会列表数量不对"
    assert sessions[0]["id"] == session_id, "读书会ID不匹配"
    print("✅ 读书会列表查询成功")
    
    # 3. 多个用户报名
    print_section("步骤 3: 多个用户报名参加")
    participants = ["小明", "小红", "小刚"]
    for nickname in participants:
        response = requests.post(
            f"{API_BASE}/api/sessions/{session_id}/join",
            json={"nickname": nickname}
        )
        print(f"用户 '{nickname}' 报名: 状态码 {response.status_code}")
        assert response.status_code == 200, f"用户 {nickname} 报名失败"
    
    print("✅ 所有用户报名成功")
    
    # 4. 测试重复报名
    print_section("步骤 4: 测试重复报名（预期失败）")
    response = requests.post(
        f"{API_BASE}/api/sessions/{session_id}/join",
        json={"nickname": "小明"}
    )
    print(f"重复报名状态码: {response.status_code}")
    print(f"错误信息: {response.json().get('detail', '无')}")
    
    assert response.status_code == 400, "重复报名应该返回400错误"
    print("✅ 重复报名正确拒绝")
    
    # 5. 查看读书会详情
    print_section("步骤 5: 查看读书会详情")
    response = requests.get(f"{API_BASE}/api/sessions/{session_id}")
    session_detail = response.json()
    print(f"书名: {session_detail['book_title']}")
    print(f"主持人: {session_detail['host_name']}")
    print(f"报名人数: {len(session_detail['participants'])}")
    print(f"书评数量: {len(session_detail['reviews'])}")
    
    assert len(session_detail["participants"]) == 3, "参与者数量不对"
    participant_names = [p["nickname"] for p in session_detail["participants"]]
    assert set(participant_names) == set(participants), "参与者列表不对"
    print("✅ 读书会详情查询正确")
    
    # 6. 提交书评
    print_section("步骤 6: 用户提交书评")
    reviews = [
        ("小明", "非常有启发的一本书，让我学到了很多！"),
        ("小红", "瑞·达利欧的原则值得每个人学习！"),
        ("小刚", "读了三遍，每次都有新收获。")
    ]
    
    for nickname, content in reviews:
        response = requests.post(
            f"{API_BASE}/api/sessions/{session_id}/reviews",
            json={"nickname": nickname, "content": content}
        )
        print(f"{nickname} 提交书评: 状态码 {response.status_code}")
        assert response.status_code == 200, f"{nickname} 提交书评失败"
    
    print("✅ 所有书评提交成功")
    
    # 7. 验证书评汇总
    print_section("步骤 7: 验证书评汇总")
    response = requests.get(f"{API_BASE}/api/sessions/{session_id}")
    session_detail = response.json()
    
    print(f"书评总数: {len(session_detail['reviews'])}")
    for i, review in enumerate(session_detail['reviews'], 1):
        print(f"  {i}. {review['nickname']}: {review['content']}")
    
    assert len(session_detail["reviews"]) == 3, "书评数量不对"
    print("✅ 书评汇总正确")
    
    # 8. 取消报名
    print_section("步骤 8: 用户取消报名")
    response = requests.post(
        f"{API_BASE}/api/sessions/{session_id}/leave",
        json={"nickname": "小刚"}
    )
    print(f"小刚取消报名: 状态码 {response.status_code}")
    assert response.status_code == 200, "取消报名失败"
    
    response = requests.get(f"{API_BASE}/api/sessions/{session_id}")
    session_detail = response.json()
    print(f"取消报名后人数: {len(session_detail['participants'])}")
    
    assert len(session_detail["participants"]) == 2, "取消报名后人数不对"
    participant_names = [p["nickname"] for p in session_detail["participants"]]
    assert "小刚" not in participant_names, "小刚应该已经取消报名"
    print("✅ 取消报名功能正常")
    
    print_section("🎉 所有端到端测试通过！")
    print("\n✅ 完整业务流程验证成功！")
    print("\n📊 测试总结：")
    print("  - 创建读书会：通过")
    print("  - 查询读书会列表：通过")
    print("  - 用户报名：通过")
    print("  - 重复报名防护：通过")
    print("  - 查询读书会详情：通过")
    print("  - 提交书评：通过")
    print("  - 书评汇总展示：通过")
    print("  - 取消报名：通过")
    
    return True


if __name__ == "__main__":
    try:
        success = test_end_to_end()
        sys.exit(0 if success else 1)
    except requests.exceptions.ConnectionError:
        print("\n❌ 无法连接到后端服务！")
        print("请确保后端服务已启动在 http://localhost:8000")
        print("启动命令: cd api/ && python3 main.py")
        sys.exit(1)
    except AssertionError as e:
        print(f"\n❌ 测试失败: {e}")
        sys.exit(1)
    except Exception as e:
        print(f"\n💥 测试发生异常: {type(e).__name__}: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)
