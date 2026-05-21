using Microsoft.EntityFrameworkCore;
using TaskManagement.API.Data;
using TaskManagement.API.Models;
using TaskManagement.API.Models.DTOs;

namespace TaskManagement.API.Services;

public interface ITaskService
{
    Task<List<TaskDto>> GetTasksAsync(int userId, string? priority, bool? isCompleted, string? sortBy, string? sortDir);
    Task<TaskDto?> GetTaskByIdAsync(int id, int userId);
    Task<TaskDto> CreateTaskAsync(int userId, CreateTaskRequest request);
    Task<TaskDto?> UpdateTaskAsync(int id, int userId, UpdateTaskRequest request);
    Task<bool> DeleteTaskAsync(int id, int userId);
    Task<TaskDto?> ToggleCompleteAsync(int id, int userId);
}

public class TaskService : ITaskService
{
    private readonly AppDbContext _db;

    public TaskService(AppDbContext db) => _db = db;

    public async Task<List<TaskDto>> GetTasksAsync(
        int userId, string? priority, bool? isCompleted, string? sortBy, string? sortDir)
    {
        var query = _db.Tasks.Where(t => t.UserId == userId);

        // Filtering
        if (!string.IsNullOrWhiteSpace(priority))
            query = query.Where(t => t.Priority == priority);

        if (isCompleted.HasValue)
            query = query.Where(t => t.IsCompleted == isCompleted.Value);

        // Sorting
        bool desc = sortDir?.ToLower() == "desc";
        query = sortBy?.ToLower() switch
        {
            "title"       => desc ? query.OrderByDescending(t => t.Title)       : query.OrderBy(t => t.Title),
            "priority"    => desc ? query.OrderByDescending(t => t.Priority)    : query.OrderBy(t => t.Priority),
            "duedate"     => desc ? query.OrderByDescending(t => t.DueDate)     : query.OrderBy(t => t.DueDate),
            "iscompleted" => desc ? query.OrderByDescending(t => t.IsCompleted) : query.OrderBy(t => t.IsCompleted),
            _             => desc ? query.OrderByDescending(t => t.CreatedAt)   : query.OrderBy(t => t.CreatedAt)
        };

        return await query.Select(t => MapToDto(t)).ToListAsync();
    }

    public async Task<TaskDto?> GetTaskByIdAsync(int id, int userId)
    {
        var task = await _db.Tasks.FirstOrDefaultAsync(t => t.Id == id && t.UserId == userId);
        return task == null ? null : MapToDto(task);
    }

    public async Task<TaskDto> CreateTaskAsync(int userId, CreateTaskRequest request)
    {
        var task = new TaskItem
        {
            Title       = request.Title.Trim(),
            Description = request.Description?.Trim(),
            Priority    = request.Priority,
            DueDate     = request.DueDate,
            UserId      = userId,
            CreatedAt   = DateTime.UtcNow,
            UpdatedAt   = DateTime.UtcNow
        };

        _db.Tasks.Add(task);
        await _db.SaveChangesAsync();
        return MapToDto(task);
    }

    public async Task<TaskDto?> UpdateTaskAsync(int id, int userId, UpdateTaskRequest request)
    {
        var task = await _db.Tasks.FirstOrDefaultAsync(t => t.Id == id && t.UserId == userId);
        if (task == null) return null;

        task.Title       = request.Title.Trim();
        task.Description = request.Description?.Trim();
        task.IsCompleted = request.IsCompleted;
        task.Priority    = request.Priority;
        task.DueDate     = request.DueDate;
        task.UpdatedAt   = DateTime.UtcNow;

        await _db.SaveChangesAsync();
        return MapToDto(task);
    }

    public async Task<bool> DeleteTaskAsync(int id, int userId)
    {
        var task = await _db.Tasks.FirstOrDefaultAsync(t => t.Id == id && t.UserId == userId);
        if (task == null) return false;

        _db.Tasks.Remove(task);
        await _db.SaveChangesAsync();
        return true;
    }

    public async Task<TaskDto?> ToggleCompleteAsync(int id, int userId)
    {
        var task = await _db.Tasks.FirstOrDefaultAsync(t => t.Id == id && t.UserId == userId);
        if (task == null) return null;

        task.IsCompleted = !task.IsCompleted;
        task.UpdatedAt   = DateTime.UtcNow;
        await _db.SaveChangesAsync();
        return MapToDto(task);
    }

    private static TaskDto MapToDto(TaskItem t) => new()
    {
        Id          = t.Id,
        Title       = t.Title,
        Description = t.Description,
        IsCompleted = t.IsCompleted,
        Priority    = t.Priority,
        DueDate     = t.DueDate,
        CreatedAt   = t.CreatedAt,
        UpdatedAt   = t.UpdatedAt
    };
}
