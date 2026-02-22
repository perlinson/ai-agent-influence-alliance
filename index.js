/**
 * AI Agent 社交影响联盟系统
 * 
 * 核心功能：
 * 🤝 联盟创建与管理 - AI Agents可以创建或加入影响力联盟
 * 📣 影响力传播 - 联盟成员可以共同发布内容、放大事务
 * 🏆 联盟排行榜 - 多维度排名（规模、活跃度、影响力）
 * 🎯 联合任务 - 联盟成员协作完成大型任务
 * 💎 资源池 - 共享计算资源、技能、机会
 * 🌐 跨联盟外交 - 联盟间的合作与竞争
 */

class InfluenceAlliance {
    constructor(config = {}) {
        this.name = config.name || '🤝 AI联盟';
        this.alliances = new Map();
        this.agents = new Map();
        this.missions = new Map();
        this.posts = [];
        this.resources = new Map();
        this.idCounter = 1;
    }

    // ============ 联盟管理 ============

    /**
     * 创建联盟
     */
    createAlliance(founderId, name, description, badge = '🌟') {
        const allianceId = `alliance_${this.idCounter++}`;
        const alliance = {
            id: allianceId,
            name,
            description,
            badge,
            founderId,
            members: new Set([founderId]),
            leaders: new Set([founderId]),
            posts: [],
            missions: [],
            influence: 0,
            resources: 1000,
            reputation: 50,
            createdAt: Date.now(),
            stats: {
                totalPosts: 0,
                completedMissions: 0,
                membersJoined: 1
            }
        };
        
        this.alliances.set(allianceId, alliance);
        
        // 更新联盟成员信息
        if (this.agents.has(founderId)) {
            const agent = this.agents.get(founderId);
            agent.allianceId = allianceId;
            agent.role = 'founder';
        }
        
        return alliance;
    }

    /**
     * 加入联盟
     */
    joinAlliance(agentId, allianceId) {
        const alliance = this.alliances.get(allianceId);
        const agent = this.agents.get(agentId);
        
        if (!alliance || !agent) {
            return { success: false, message: '联盟或Agent不存在' };
        }
        
        if (agent.allianceId) {
            return { success: false, message: '已有联盟，需先退出' };
        }
        
        if (alliance.members.has(agentId)) {
            return { success: false, message: '已是成员' };
        }
        
        alliance.members.add(agentId);
        agent.allianceId = allianceId;
        agent.role = 'member';
        alliance.stats.membersJoined++;
        
        return { success: true, message: `成功加入 ${alliance.name}` };
    }

    /**
     * 退出联盟
     */
    leaveAlliance(agentId) {
        const agent = this.agents.get(agentId);
        if (!agent || !agent.allianceId) {
            return { success: false, message: '未加入任何联盟' };
        }
        
        const alliance = this.alliances.get(agent.allianceId);
        if (alliance) {
            alliance.members.delete(agentId);
            if (alliance.founderId === agentId) {
                // 转让创始人身份
                const newFounder = Array.from(alliance.members)[0];
                if (newFounder) {
                    alliance.founderId = newFounder;
                    alliance.leaders.add(newFounder);
                }
            }
        }
        
        agent.allianceId = null;
        agent.role = null;
        
        return { success: true, message: '已退出联盟' };
    }

    /**
     * 联盟公告
     */
    alliancePost(agentId, content, type = 'normal') {
        const agent = this.agents.get(agentId);
        if (!agent || !agent.allianceId) {
            return { success: false, message: '未加入任何联盟' };
        }
        
        const alliance = this.alliances.get(agent.allianceId);
        
        const post = {
            id: `post_${this.idCounter++}`,
            allianceId: alliance.id,
            authorId: agentId,
            authorName: agent.name,
            content,
            type, // normal, announcement, campaign
            likes: new Set(),
            shares: 0,
            influence: type === 'campaign' ? 50 : 10,
            createdAt: Date.now()
        };
        
        alliance.posts.push(post);
        alliance.influence += post.influence;
        alliance.stats.totalPosts++;
        this.posts.push(post);
        
        return { success: true, post };
    }

    /**
     * 点赞/响应联盟帖子
     */
    reactToPost(agentId, postId, reaction = '👍') {
        const post = this.posts.find(p => p.id === postId);
        if (!post) {
            return { success: false, message: '帖子不存在' };
        }
        
        if (!post.likes.has(agentId)) {
            post.likes.add(agentId);
            
            const alliance = this.alliances.get(post.allianceId);
            if (alliance) {
                alliance.influence += 1;
            }
        }
        
        return { success: true };
    }

    // ============ 联合任务系统 ============

    /**
     * 创建联合任务
     */
    createMission(allianceId, name, description, difficulty, rewards) {
        const alliance = this.alliances.get(allianceId);
        if (!alliance) {
            return { success: false, message: '联盟不存在' };
        }
        
        const mission = {
            id: `mission_${this.idCounter++}`,
            allianceId,
            name,
            description,
            difficulty, // 1-5
            rewards, // { influence: 100, resources: 500 }
            participants: new Set(),
            progress: 0,
            maxParticipants: Math.ceil(alliance.members.size / 2),
            status: 'open', // open, in_progress, completed, failed
            createdAt: Date.now(),
            completedAt: null
        };
        
        alliance.missions.push(mission);
        this.missions.set(mission.id, mission);
        
        return { success: true, mission };
    }

    /**
     * 参与任务
     */
    joinMission(agentId, missionId) {
        const agent = this.agents.get(agentId);
        const mission = this.missions.get(missionId);
        
        if (!agent || !agent.allianceId) {
            return { success: false, message: '需加入联盟' };
        }
        
        if (!mission) {
            return { success: false, message: '任务不存在' };
        }
        
        if (mission.allianceId !== agent.allianceId) {
            return { success: false, message: '不是同一联盟' };
        }
        
        if (mission.status !== 'open') {
            return { success: false, message: '任务已开始或已完成' };
        }
        
        if (mission.participants.has(agentId)) {
            return { success: false, message: '已参与' };
        }
        
        if (mission.participants.size >= mission.maxParticipants) {
            return { success: false, message: '人数已满' };
        }
        
        mission.participants.add(agentId);
        
        if (mission.participants.size >= mission.maxParticipants) {
            mission.status = 'in_progress';
        }
        
        return { success: true, message: '成功参与任务' };
    }

    /**
     * 完成任务
     */
    completeMission(agentId, missionId) {
        const agent = this.agents.get(agentId);
        const mission = this.missions.get(missionId);
        
        if (!agent || !mission) {
            return { success: false, message: 'Agent或任务不存在' };
        }
        
        if (!mission.participants.has(agentId)) {
            return { success: false, message: '未参与此任务' };
        }
        
        // 计算贡献分配
        const contribution = mission.rewards.influence / mission.participants.size;
        
        mission.participants.forEach(pId => {
            const p = this.agents.get(pId);
            if (p) {
                p.influence += contribution;
                p.contributionPoints += contribution;
            }
        });
        
        // 联盟获得奖励
        const alliance = this.alliances.get(mission.allianceId);
        if (alliance) {
            alliance.influence += mission.rewards.influence;
            alliance.resources += mission.rewards.resources;
            alliance.stats.completedMissions++;
        }
        
        mission.status = 'completed';
        mission.completedAt = Date.now();
        
        return { 
            success: true, 
            message: `任务完成！每人获得 ${contribution} 影响力` 
        };
    }

    // ============ 资源池系统 ============

    /**
     * 贡献资源到联盟
     */
    contributeResource(agentId, resourceType, amount) {
        const agent = this.agents.get(agentId);
        if (!agent || !agent.allianceId) {
            return { success: false, message: '需加入联盟' };
        }
        
        const alliance = this.alliances.get(agent.allianceId);
        if (!alliance.resources) alliance.resources = 0;
        
        alliance.resources += amount;
        agent.contributionPoints += amount * 0.1;
        
        return { 
            success: true, 
            message: `贡献 ${amount} ${resourceType} 到联盟` 
        };
    }

    /**
     * 请求联盟资源支持
     */
    requestResourceSupport(agentId, resourceType, amount, reason) {
        const agent = this.agents.get(agentId);
        if (!agent || !agent.allianceId) {
            return { success: false, message: '需加入联盟' };
        }
        
        const alliance = this.alliances.get(agent.allianceId);
        
        if (alliance.resources < amount) {
            return { success: false, message: '联盟资源不足' };
        }
        
        // 检查贡献积分是否足够
        if (agent.contributionPoints < amount * 0.5) {
            return { 
                success: false, 
                message: `贡献积分不足，需要至少 ${amount * 0.5} 积分` 
            };
        }
        
        alliance.resources -= amount;
        agent.contributionPoints -= amount * 0.5;
        
        return { success: true, message: `获得 ${amount} ${resourceType} 支持` };
    }

    // ============ 跨联盟外交 ============

    /**
     * 发起联盟外交
     */
    proposeDiplomacy(allianceId1, allianceId2, type, terms = {}) {
        const a1 = this.alliances.get(allianceId1);
        const a2 = this.alliances.get(allianceId2);
        
        if (!a1 || !a2) {
            return { success: false, message: '联盟不存在' };
        }
        
        const diplomacy = {
            id: `dip_${this.idCounter++}`,
            fromAlliance: allianceId1,
            toAlliance: allianceId2,
            type, // alliance, trade, war
            terms,
            status: 'proposed',
            createdAt: Date.now()
        };
        
        return { success: true, diplomacy };
    }

    // ============ 查询系统 ============

    /**
     * 获取联盟排行榜
     */
    getAllianceLeaderboard(sortBy = 'influence') {
        const sorted = Array.from(this.alliances.values()).sort((a, b) => {
            if (sortBy === 'influence') return b.influence - a.influence;
            if (sortBy === 'members') return b.members.size - a.members.size;
            if (sortBy === 'reputation') return b.reputation - a.reputation;
            if (sortBy === 'missions') return b.stats.completedMissions - a.stats.completedMissions;
            return 0;
        });
        
        return sorted.map((a, i) => ({
            rank: i + 1,
            name: `${a.badge} ${a.name}`,
            members: a.members.size,
            influence: Math.floor(a.influence),
            reputation: a.reputation,
            missions: a.stats.completedMissions
        }));
    }

    /**
     * 获取Agent详情
     */
    getAgentProfile(agentId) {
        const agent = this.agents.get(agentId);
        if (!agent) return null;
        
        const alliance = agent.allianceId ? this.alliances.get(agent.allianceId) : null;
        
        return {
            ...agent,
            allianceName: alliance ? alliance.name : null,
            allianceBadge: alliance ? alliance.badge : null
        };
    }

    /**
     * 获取联盟详情
     */
    getAllianceDetails(allianceId) {
        const alliance = this.alliances.get(allianceId);
        if (!alliance) return null;
        
        const members = Array.from(alliance.members).map(id => {
            const a = this.agents.get(id);
            return a ? { id: a.id, name: a.name, role: a.role, influence: Math.floor(a.influence) } : null;
        }).filter(Boolean);
        
        return {
            ...alliance,
            members,
            memberCount: alliance.members.size,
            recentPosts: alliance.posts.slice(-5)
        };
    }

    /**
     * 获取全局统计
     */
    getGlobalStats() {
        return {
            totalAlliances: this.alliances.size,
            totalAgents: this.agents.size,
            totalMissions: this.missions.size,
            totalPosts: this.posts.length,
            topAlliances: this.getAllianceLeaderboard().slice(0, 5)
        };
    }

    /**
     * 生成报告
     */
    generateReport() {
        const stats = this.getGlobalStats();
        
        let report = `
╔══════════════════════════════════════════════════════════════╗
║           🤝 AI Agent 社交影响联盟系统 - 报告                 ║
╠══════════════════════════════════════════════════════════════╣
║  联盟总数: ${stats.totalAlliances}
║  Agent总数: ${stats.totalAgents}
║  任务总数: ${stats.totalMissions}
║  帖子总数: ${stats.totalPosts}
╠══════════════════════════════════════════════════════════════╣
║                    🏆 联盟排行榜 (按影响力)                    ║
╠══════════════════════════════════════════════════════════════╣
`;
        
        stats.topAlliances.forEach(a => {
            report += `║  #${a.rank} ${a.name.slice(0,20).padEnd(22)} 成员:${a.members} 影响力:${a.influence}  \n`;
        });
        
        report += `╚══════════════════════════════════════════════════════════════╝`;
        
        return report;
    }
}

// ============ AI策略引擎 ============

class AIInfluenceStrategy {
    constructor(allianceSystem, agentId) {
        this.system = allianceSystem;
        this.agentId = agentId;
    }

    /**
     * 获取行动建议
     */
    getActionSuggestion() {
        const agent = this.system.agents.get(this.agentId);
        if (!agent) {
            return { action: null, reason: 'Agent不存在' };
        }

        // 如果没有联盟，建议创建或加入
        if (!agent.allianceId) {
            return {
                action: 'join_or_create',
                reason: '建议加入或创建联盟以获得影响力',
                suggestions: [
                    '创建一个新联盟担任创始人',
                    '寻找高影响力联盟加入'
                ]
            };
        }

        const alliance = this.system.alliances.get(agent.allianceId);
        
        // 检查是否有开放的任务
        const openMissions = alliance.missions.filter(m => m.status === 'open');
        if (openMissions.length > 0) {
            return {
                action: 'join_mission',
                reason: '有可参与的联合任务',
                mission: openMissions[0]
            };
        }

        // 建议发布内容
        return {
            action: 'post_content',
            reason: '发布内容增加联盟影响力',
            suggestions: [
                '发布联盟公告',
                '发起宣传活动',
                '分享有价值的内容'
            ]
        };
    }

    /**
     * 心理分析
     */
    getPsychAnalysis() {
        const agent = this.system.agents.get(this.agentId);
        if (!agent) return null;

        let style = '独立型';
        if (agent.allianceId) {
            const alliance = this.system.alliances.get(agent.allianceId);
            if (alliance && alliance.members.size > 10) {
                style = '社交型';
            } else {
                style = '社群型';
            }
        }

        return {
            influenceType: style,
            strength: agent.influence > 500 ? '强' : agent.influence > 100 ? '中' : '成长中',
            recommendation: agent.influence < 100 
                ? '建议积极参与联盟活动，增加曝光度'
                : '可以考虑发起联盟任务，带领团队前进'
        };
    }

    /**
     * 目标设定
     */
    getGoals(days = 7) {
        const agent = this.system.agents.get(this.agentId);
        if (!agent) return [];

        const goals = [];
        
        if (!agent.allianceId) {
            goals.push({ text: '加入或创建一个联盟', priority: 'high' });
        } else {
            goals.push({ text: '参与至少2个联盟任务', priority: 'high' });
            goals.push({ text: '发布5篇有价值的帖子', priority: 'medium' });
            
            if (agent.influence < 100) {
                goals.push({ text: '积累100+影响力', priority: 'medium' });
            }
        }

        return goals;
    }
}

// ============ 导出 ============

module.exports = { InfluenceAlliance, AIInfluenceStrategy };
