-- =============================================
-- Task Management Application - Database Setup
-- =============================================

USE master;
GO

-- Create Database
IF NOT EXISTS (SELECT name FROM sys.databases WHERE name = 'TaskManagementDB')
BEGIN
    CREATE DATABASE TaskManagementDB;
END
GO

USE TaskManagementDB;
GO

-- =============================================
-- Users Table
-- =============================================
IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='Users' AND xtype='U')
BEGIN
    CREATE TABLE Users (
        Id          INT IDENTITY(1,1) PRIMARY KEY,
        Username    NVARCHAR(100) NOT NULL UNIQUE,
        PasswordHash NVARCHAR(256) NOT NULL,
        Email       NVARCHAR(200),
        CreatedAt   DATETIME2 DEFAULT GETUTCDATE(),
        IsActive    BIT DEFAULT 1
    );
END
GO

-- =============================================
-- Tasks Table
-- =============================================
IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='Tasks' AND xtype='U')
BEGIN
    CREATE TABLE Tasks (
        Id          INT IDENTITY(1,1) PRIMARY KEY,
        Title       NVARCHAR(200) NOT NULL,
        Description NVARCHAR(1000),
        IsCompleted BIT DEFAULT 0,
        Priority    NVARCHAR(20) NOT NULL DEFAULT 'Medium',  -- Low, Medium, High
        DueDate     DATETIME2,
        CreatedAt   DATETIME2 DEFAULT GETUTCDATE(),
        UpdatedAt   DATETIME2 DEFAULT GETUTCDATE(),
        UserId      INT NOT NULL,
        CONSTRAINT FK_Tasks_Users FOREIGN KEY (UserId) REFERENCES Users(Id) ON DELETE CASCADE
    );
END
GO

-- =============================================
-- Seed: Default Users (password = "password123")
-- SHA256 hash of "password123"
-- =============================================
IF NOT EXISTS (SELECT 1 FROM Users WHERE Username = 'admin')
BEGIN
    INSERT INTO Users (Username, PasswordHash, Email)
    VALUES 
        ('admin',  '75K3eLr+dx6JJFuJ7LwIpEpOFmwGZZkRiB84PURz6U8=', 'admin@taskapp.com'),
        ('john',   '75K3eLr+dx6JJFuJ7LwIpEpOFmwGZZkRiB84PURz6U8=', 'john@taskapp.com'),
        ('jane',   '75K3eLr+dx6JJFuJ7LwIpEpOFmwGZZkRiB84PURz6U8=', 'jane@taskapp.com');
END
GO

-- =============================================
-- Seed: Sample Tasks
-- =============================================
IF NOT EXISTS (SELECT 1 FROM Tasks)
BEGIN
    DECLARE @AdminId INT = (SELECT Id FROM Users WHERE Username = 'admin');
    INSERT INTO Tasks (Title, Description, IsCompleted, Priority, DueDate, UserId)
    VALUES
        ('Set up development environment', 'Install VS Code, Node.js and .NET SDK', 1, 'High',   DATEADD(day, -5, GETUTCDATE()), @AdminId),
        ('Design database schema',          'Plan tables for task management app',   1, 'High',   DATEADD(day, -3, GETUTCDATE()), @AdminId),
        ('Build REST API',                  'Implement CRUD endpoints in .NET',      0, 'High',   DATEADD(day,  2, GETUTCDATE()), @AdminId),
        ('Create Angular frontend',         'Build task list and form components',   0, 'Medium', DATEADD(day,  5, GETUTCDATE()), @AdminId),
        ('Write unit tests',                'Cover service and controller layers',   0, 'Low',    DATEADD(day, 10, GETUTCDATE()), @AdminId),
        ('Deploy to staging',               'Push to Azure or IIS staging server',   0, 'Medium', DATEADD(day, 15, GETUTCDATE()), @AdminId);
END
GO

PRINT 'Database setup complete.';
GO
