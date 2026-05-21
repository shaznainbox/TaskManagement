using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using TaskManagement.API.Models.DTOs;
using TaskManagement.API.Services;

namespace TaskManagement.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class TasksController : ControllerBase
{
    private readonly ITaskService _tasks;

    public TasksController(ITaskService tasks) => _tasks = tasks;

    private int CurrentUserId =>
        int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    /// <summary>Get all tasks for the authenticated user with optional filtering/sorting.</summary>
    [HttpGet]
    public async Task<IActionResult> GetAll(
        [FromQuery] string? priority,
        [FromQuery] bool? isCompleted,
        [FromQuery] string? sortBy,
        [FromQuery] string? sortDir)
    {
        var tasks = await _tasks.GetTasksAsync(CurrentUserId, priority, isCompleted, sortBy, sortDir);
        return Ok(ApiResponse<List<TaskDto>>.Ok(tasks));
    }

    /// <summary>Get a single task by ID.</summary>
    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(int id)
    {
        var task = await _tasks.GetTaskByIdAsync(id, CurrentUserId);
        if (task == null)
            return NotFound(ApiResponse<TaskDto>.Fail("Task not found."));

        return Ok(ApiResponse<TaskDto>.Ok(task));
    }

    /// <summary>Create a new task.</summary>
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateTaskRequest request)
    {
        if (!ModelState.IsValid)
            return BadRequest(ApiResponse<object>.Fail(
                string.Join("; ", ModelState.Values.SelectMany(v => v.Errors).Select(e => e.ErrorMessage))));

        var task = await _tasks.CreateTaskAsync(CurrentUserId, request);
        return CreatedAtAction(nameof(GetById), new { id = task.Id },
            ApiResponse<TaskDto>.Ok(task, "Task created successfully."));
    }

    /// <summary>Update an existing task.</summary>
    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateTaskRequest request)
    {
        if (!ModelState.IsValid)
            return BadRequest(ApiResponse<object>.Fail(
                string.Join("; ", ModelState.Values.SelectMany(v => v.Errors).Select(e => e.ErrorMessage))));

        var task = await _tasks.UpdateTaskAsync(id, CurrentUserId, request);
        if (task == null)
            return NotFound(ApiResponse<TaskDto>.Fail("Task not found."));

        return Ok(ApiResponse<TaskDto>.Ok(task, "Task updated successfully."));
    }

    /// <summary>Delete a task.</summary>
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        var deleted = await _tasks.DeleteTaskAsync(id, CurrentUserId);
        if (!deleted)
            return NotFound(ApiResponse<object>.Fail("Task not found."));

        return Ok(ApiResponse<object>.Ok(null, "Task deleted successfully."));
    }

    /// <summary>Toggle the completion status of a task.</summary>
    [HttpPatch("{id:int}/toggle")]
    public async Task<IActionResult> Toggle(int id)
    {
        var task = await _tasks.ToggleCompleteAsync(id, CurrentUserId);
        if (task == null)
            return NotFound(ApiResponse<TaskDto>.Fail("Task not found."));

        return Ok(ApiResponse<TaskDto>.Ok(task,
            task.IsCompleted ? "Task marked as completed." : "Task marked as incomplete."));
    }
}
