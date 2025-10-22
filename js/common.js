// 通用JavaScript功能

// 模拟数据库
const DB = {
    users: [
        { id: 1, username: 'admin', password: 'admin123', role: 'admin', name: '管理员' },
        { id: 2, username: 'teacher1', password: 'teacher123', role: 'teacher', name: '张老师' },
        { id: 3, username: 'student1', password: 'student123', role: 'student', name: '李小明' }
    ],
    students: [
        { id: 1, studentId: '2024001', name: '李小明', gender: '男', age: 20, classId: 1, phone: '13800138001', email: 'lixiaoming@email.com' },
        { id: 2, studentId: '2024002', name: '王小红', gender: '女', age: 19, classId: 1, phone: '13800138002', email: 'wangxiaohong@email.com' },
        { id: 3, studentId: '2024003', name: '张三', gender: '男', age: 21, classId: 2, phone: '13800138003', email: 'zhangsan@email.com' },
        { id: 4, studentId: '2024004', name: '李四', gender: '女', age: 20, classId: 2, phone: '13800138004', email: 'lisi@email.com' }
    ],
    teachers: [
        { id: 1, teacherId: 'T001', name: '张老师', gender: '男', age: 35, subject: '数学', phone: '13900139001', email: 'zhangteacher@email.com' },
        { id: 2, teacherId: 'T002', name: '李老师', gender: '女', age: 32, subject: '英语', phone: '13900139002', email: 'liteacher@email.com' }
    ],
    classes: [
        { id: 1, className: '计算机科学与技术1班', grade: '2024', studentCount: 30 },
        { id: 2, className: '软件工程1班', grade: '2024', studentCount: 28 }
    ],
    courses: [
        { id: 1, courseId: 'C001', courseName: '高等数学', credits: 4, teacherId: 1, classId: 1 },
        { id: 2, courseId: 'C002', courseName: '大学英语', credits: 3, teacherId: 2, classId: 1 },
        { id: 3, courseId: 'C003', courseName: '程序设计基础', credits: 4, teacherId: 1, classId: 2 }
    ],
    grades: [
        { id: 1, studentId: 1, courseId: 1, score: 85, semester: '2024-1' },
        { id: 2, studentId: 1, courseId: 2, score: 92, semester: '2024-1' },
        { id: 3, studentId: 2, courseId: 1, score: 78, semester: '2024-1' },
        { id: 4, studentId: 2, courseId: 2, score: 88, semester: '2024-1' }
    ]
};

// 本地存储管理
const Storage = {
    set: function(key, value) {
        localStorage.setItem(key, JSON.stringify(value));
    },
    
    get: function(key) {
        const value = localStorage.getItem(key);
        return value ? JSON.parse(value) : null;
    },
    
    remove: function(key) {
        localStorage.removeItem(key);
    },
    
    clear: function() {
        localStorage.clear();
    }
};

// 用户认证管理
const Auth = {
    login: function(username, password) {
        const user = DB.users.find(u => u.username === username && u.password === password);
        if (user) {
            Storage.set('currentUser', user);
            return { success: true, user: user };
        }
        return { success: false, message: '用户名或密码错误' };
    },
    
    logout: function() {
        Storage.remove('currentUser');
        window.location.href = '../index.html';
    },
    
    getCurrentUser: function() {
        return Storage.get('currentUser');
    },
    
    isLoggedIn: function() {
        return this.getCurrentUser() !== null;
    },
    
    hasRole: function(role) {
        const user = this.getCurrentUser();
        return user && user.role === role;
    }
};

// 通用工具函数
const Utils = {
    // 显示消息提示
    showMessage: function(message, type = 'info') {
        const alertDiv = document.createElement('div');
        alertDiv.className = `alert alert-${type}`;
        alertDiv.textContent = message;
        
        const container = document.querySelector('.main-content') || document.querySelector('.main') || document.body;
        container.insertBefore(alertDiv, container.firstChild);
        
        setTimeout(() => {
            alertDiv.remove();
        }, 3000);
    },
    
    // 确认对话框
    confirm: function(message) {
        return confirm(message);
    },
    
    // 格式化日期
    formatDate: function(date) {
        if (!(date instanceof Date)) {
            date = new Date(date);
        }
        return date.toLocaleDateString('zh-CN');
    },
    
    // 生成随机ID
    generateId: function() {
        return Date.now() + Math.random().toString(36).substr(2, 9);
    },
    
    // 验证邮箱格式
    validateEmail: function(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    },
    
    // 验证手机号格式
    validatePhone: function(phone) {
        const re = /^1[3-9]\d{9}$/;
        return re.test(phone);
    }
};

// 数据管理
const DataManager = {
    // 学生数据管理
    students: {
        getAll: () => DB.students,
        getById: (id) => DB.students.find(s => s.id === parseInt(id)),
        getByStudentId: (studentId) => DB.students.find(s => s.studentId === studentId),
        add: (student) => {
            student.id = DB.students.length > 0 ? Math.max(...DB.students.map(s => s.id)) + 1 : 1;
            DB.students.push(student);
            return student;
        },
        update: (id, student) => {
            const index = DB.students.findIndex(s => s.id === parseInt(id));
            if (index !== -1) {
                DB.students[index] = { ...DB.students[index], ...student };
                return DB.students[index];
            }
            return null;
        },
        delete: (id) => {
            const index = DB.students.findIndex(s => s.id === parseInt(id));
            if (index !== -1) {
                return DB.students.splice(index, 1)[0];
            }
            return null;
        }
    },
    
    // 教师数据管理
    teachers: {
        getAll: () => DB.teachers,
        getById: (id) => DB.teachers.find(t => t.id === parseInt(id)),
        add: (teacher) => {
            teacher.id = DB.teachers.length > 0 ? Math.max(...DB.teachers.map(t => t.id)) + 1 : 1;
            DB.teachers.push(teacher);
            return teacher;
        },
        update: (id, teacher) => {
            const index = DB.teachers.findIndex(t => t.id === parseInt(id));
            if (index !== -1) {
                DB.teachers[index] = { ...DB.teachers[index], ...teacher };
                return DB.teachers[index];
            }
            return null;
        },
        delete: (id) => {
            const index = DB.teachers.findIndex(t => t.id === parseInt(id));
            if (index !== -1) {
                return DB.teachers.splice(index, 1)[0];
            }
            return null;
        }
    },
    
    // 班级数据管理
    classes: {
        getAll: () => DB.classes,
        getById: (id) => DB.classes.find(c => c.id === parseInt(id)),
        add: (classInfo) => {
            classInfo.id = DB.classes.length > 0 ? Math.max(...DB.classes.map(c => c.id)) + 1 : 1;
            DB.classes.push(classInfo);
            return classInfo;
        },
        update: (id, classInfo) => {
            const index = DB.classes.findIndex(c => c.id === parseInt(id));
            if (index !== -1) {
                DB.classes[index] = { ...DB.classes[index], ...classInfo };
                return DB.classes[index];
            }
            return null;
        },
        delete: (id) => {
            const index = DB.classes.findIndex(c => c.id === parseInt(id));
            if (index !== -1) {
                return DB.classes.splice(index, 1)[0];
            }
            return null;
        }
    },
    
    // 课程数据管理
    courses: {
        getAll: () => DB.courses,
        getById: (id) => DB.courses.find(c => c.id === parseInt(id)),
        add: (course) => {
            course.id = DB.courses.length > 0 ? Math.max(...DB.courses.map(c => c.id)) + 1 : 1;
            DB.courses.push(course);
            return course;
        },
        update: (id, course) => {
            const index = DB.courses.findIndex(c => c.id === parseInt(id));
            if (index !== -1) {
                DB.courses[index] = { ...DB.courses[index], ...course };
                return DB.courses[index];
            }
            return null;
        },
        delete: (id) => {
            const index = DB.courses.findIndex(c => c.id === parseInt(id));
            if (index !== -1) {
                return DB.courses.splice(index, 1)[0];
            }
            return null;
        }
    },
    
    // 成绩数据管理
    grades: {
        getAll: () => DB.grades,
        getById: (id) => DB.grades.find(g => g.id === parseInt(id)),
        getByStudentId: (studentId) => DB.grades.filter(g => g.studentId === parseInt(studentId)),
        add: (grade) => {
            grade.id = DB.grades.length > 0 ? Math.max(...DB.grades.map(g => g.id)) + 1 : 1;
            DB.grades.push(grade);
            return grade;
        },
        update: (id, grade) => {
            const index = DB.grades.findIndex(g => g.id === parseInt(id));
            if (index !== -1) {
                DB.grades[index] = { ...DB.grades[index], ...grade };
                return DB.grades[index];
            }
            return null;
        },
        delete: (id) => {
            const index = DB.grades.findIndex(g => g.id === parseInt(id));
            if (index !== -1) {
                return DB.grades.splice(index, 1)[0];
            }
            return null;
        }
    }
};

// 权限检查函数
function checkAuth() {
    const user = Auth.getCurrentUser();
    if (!user) {
        window.location.href = '../pages/login.html';
        return false;
    }
    return true;
}

// 检查管理员权限
function checkAdminAuth() {
    const user = Auth.getCurrentUser();
    if (!user || user.role !== 'admin') {
        window.location.href = '../pages/login.html';
        return false;
    }
    return true;
}

// 页面加载完成后执行
document.addEventListener('DOMContentLoaded', function() {
    // 初始化数据到本地存储
    if (!Storage.get('initialized')) {
        Storage.set('studentsData', DB.students);
        Storage.set('teachersData', DB.teachers);
        Storage.set('classesData', DB.classes);
        Storage.set('coursesData', DB.courses);
        Storage.set('gradesData', DB.grades);
        Storage.set('initialized', true);
    }
});