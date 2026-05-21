using Microsoft.AspNetCore.Mvc;
using TaskManagement.API.Models.DTOs;
using TaskManagement.API.Services;

namespace TaskManagement.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly IAuthService _auth;

    public AuthController(IAuthService auth) => _auth = auth;

    /// <summary>Login with username and password.</summary>
    [HttpPost("login")]
    [ProducesResponseType(typeof(ApiResponse<LoginResponse>), 200)]
    [ProducesResponseType(typeof(ApiResponse<object>), 401)]
    public async Task<IActionResult> Login([FromBody] LoginRequest request)
    {
        if (!ModelState.IsValid)
            return BadRequest(ApiResponse<object>.Fail("Invalid request."));

        var result = await _auth.LoginAsync(request);
        if (result == null)
            return Unauthorized(ApiResponse<LoginResponse>.Fail("Invalid username or password."));

        return Ok(ApiResponse<LoginResponse>.Ok(result, "Login successful."));
    }
}
