USE master
GO

CREATE DATABASE FUNewsManagementSystemDB
GO

USE FUNewsManagementSystemDB
GO

-- 1. Tạo bảng SystemAccount
CREATE TABLE SystemAccount (
    AccountID INT PRIMARY KEY IDENTITY(1,1),
    AccountName NVARCHAR(100) NOT NULL,
    AccountEmail NVARCHAR(100) NOT NULL UNIQUE,
    AccountRole INT NOT NULL, -- Theo: Staff = 1, Lecturer = 2
    AccountPassword NVARCHAR(100) NOT NULL
)
GO

-- 2. Tạo bảng Category
CREATE TABLE Category (
    CategoryID INT PRIMARY KEY IDENTITY(1,1),
    CategoryName NVARCHAR(100) NOT NULL,
    CategoryDescription NVARCHAR(255),
    ParentCategoryID INT NULL REFERENCES Category(CategoryID), -- Tham chiếu tự thân cho danh mục cha
    IsActive BIT NOT NULL DEFAULT 1 -- Theo[cite: 31]: active(1)/inactive(0)
)
GO

-- 3. Tạo bảng Tag
CREATE TABLE Tag (
    TagID INT PRIMARY KEY IDENTITY(1,1),
    TagName NVARCHAR(50) NOT NULL UNIQUE,
    Note NVARCHAR(255)
)
GO

-- 4. Tạo bảng NewsArticle
CREATE TABLE NewsArticle (
    NewsArticleID INT PRIMARY KEY IDENTITY(1,1),
    NewsTitle NVARCHAR(255) NOT NULL,
    Headline NVARCHAR(500),
    CreatedDate DATETIME NOT NULL DEFAULT GETDATE(),
    NewsContent NVARCHAR(MAX) NOT NULL,
    NewsSource NVARCHAR(255),
    CategoryID INT NOT NULL REFERENCES Category(CategoryID), -- Theo [cite: 27]
    NewsStatus BIT NOT NULL DEFAULT 1, -- Theo[cite: 30]: active(1)/inactive(0)
    CreatedByID INT NOT NULL REFERENCES SystemAccount(AccountID), -- Theo [cite: 28]
    UpdatedByID INT NULL REFERENCES SystemAccount(AccountID),
    ModifiedDate DATETIME NULL
)
GO

-- 5. Tạo bảng NewsTag (bảng nối nhiều-nhiều)
CREATE TABLE NewsTag (
    NewsArticleID INT NOT NULL REFERENCES NewsArticle(NewsArticleID),
    TagID INT NOT NULL REFERENCES Tag(TagID),
    PRIMARY KEY (NewsArticleID, TagID) -- Khóa chính tổng hợp
)
GO

--- CHÈN DỮ LIỆU MẪU ---

-- Chèn tài khoản (Staff = 1, Lecturer = 2) 
INSERT INTO SystemAccount (AccountName, AccountEmail, AccountRole, AccountPassword)
VALUES
(N'Staff Account 01', N'staff01@funews.edu.vn', 1, N'staff123'),
(N'Staff Account 02', N'staff02@funews.edu.vn', 1, N'staff456'),
(N'Lecturer Account 01', N'lecturer01@funews.edu.vn', 2, N'lecturer123')
GO

-- Chèn danh mục (Category)
INSERT INTO Category (CategoryName, CategoryDescription, ParentCategoryID, IsActive)
VALUES
(N'University News', N'General news about the university', NULL, 1),
(N'Academics', N'News about courses and departments', 1, 1),
(N'Admissions', N'Information for prospective students', 1, 1),
(N'Student Life', N'Clubs, events, and activities', 1, 1),
(N'Research', N'Faculty and student research projects', 2, 1),
(N'Athletics', N'Sports team news', 4, 0) -- Example of inactive category [cite: 31]
GO

-- Chèn Thẻ (Tag)
INSERT INTO Tag (TagName, Note)
VALUES
(N'WelcomeWeek', N'Events for new students'),
(N'Graduation', N'Information about commencement'),
(N'Scholarship', N'Financial aid news'),
(N'AI', N'Artificial Intelligence research'),
(N'FinalExams', N'Information about final exams schedule')
GO

-- Chèn bài viết (NewsArticle)
-- Lấy ID của Staff và Lecturer để chèn
DECLARE @StaffID INT = (SELECT AccountID FROM SystemAccount WHERE AccountEmail = 'staff01@funews.edu.vn')
DECLARE @LecturerID INT = (SELECT AccountID FROM SystemAccount WHERE AccountEmail = 'lecturer01@funews.edu.vn')

-- Lấy ID của Category
DECLARE @AdmissionsCatID INT = (SELECT CategoryID FROM Category WHERE CategoryName = 'Admissions')
DECLARE @ResearchCatID INT = (SELECT CategoryID FROM Category WHERE CategoryName = 'Research')
DECLARE @StudentLifeCatID INT = (SELECT CategoryID FROM Category WHERE CategoryName = 'Student Life')

INSERT INTO NewsArticle (NewsTitle, Headline, CreatedDate, NewsContent, NewsSource, CategoryID, NewsStatus, CreatedByID)
VALUES
(N'Welcome New Students!', N'University opens doors for the new academic year.', '2025-09-01', N'Full content about welcome week activities, orientation schedules, and resources for new students...', N'University Press Office', @AdmissionsCatID, 1, @StaffID),
(N'New AI Lab Opens', N'CS department launches state-of-the-art AI research facility.', '2025-09-05', N'The new lab is equipped with cutting-edge technology to foster innovation in machine learning and data science...', N'Tech Chronicle', @ResearchCatID, 1, @StaffID),
(N'Graduation Ceremony Announced', N'Commencement details for the class of 2025.', '2025-05-10', N'The graduation ceremony will be held on... at... Guest speakers include...', N'Registrar Office', @StudentLifeCatID, 1, @LecturerID),
(N'Old Event (Inactive)', N'This is an old news article.', '2024-01-15', N'This content is no longer relevant and the status is set to inactive.', N'Archive', @StudentLifeCatID, 0, @StaffID) -- Example of inactive news [cite: 30]
GO

-- Chèn thẻ cho bài viết (NewsTag)
-- Lấy ID bài viết
DECLARE @News1ID INT = (SELECT NewsArticleID FROM NewsArticle WHERE NewsTitle = 'Welcome New Students!')
DECLARE @News2ID INT = (SELECT NewsArticleID FROM NewsArticle WHERE NewsTitle = 'New AI Lab Opens')
DECLARE @News3ID INT = (SELECT NewsArticleID FROM NewsArticle WHERE NewsTitle = 'Graduation Ceremony Announced')

-- Lấy ID thẻ
DECLARE @TagWelcomeID INT = (SELECT TagID FROM Tag WHERE TagName = 'WelcomeWeek')
DECLARE @TagScholarshipID INT = (SELECT TagID FROM Tag WHERE TagName = 'Scholarship')
DECLARE @TagAI_ID INT = (SELECT TagID FROM Tag WHERE TagName = 'AI')
DECLARE @TagGraduationID INT = (SELECT TagID FROM Tag WHERE TagName = 'Graduation')

INSERT INTO NewsTag (NewsArticleID, TagID)
VALUES
(@News1ID, @TagWelcomeID),
(@News1ID, @TagScholarshipID),
(@News2ID, @TagAI_ID),
(@News3ID, @TagGraduationID)
GO