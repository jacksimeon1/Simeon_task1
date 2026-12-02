using System.ComponentModel.DataAnnotations;

namespace UserApi.DTOs;

public record LoginRequest([Required] string Username, [Required] string Password);

public record LoginResponse(string Token, UserDto User);

public record UserDto(int Id, string Username, string Email, string FullName, DateTime CreatedAt);

public class CreateUserRequest
{
    [Required, MinLength(3)] public string Username { get; set; } = string.Empty;
    [Required, EmailAddress] public string Email { get; set; } = string.Empty;
    [Required] public string FullName { get; set; } = string.Empty;
    [Required, MinLength(6)] public string Password { get; set; } = string.Empty;
}

public class UpdateUserRequest
{
    [Required, MinLength(3)] public string Username { get; set; } = string.Empty;
    [Required, EmailAddress] public string Email { get; set; } = string.Empty;
    [Required] public string FullName { get; set; } = string.Empty;
    /// <summary>Optional. Leave empty to keep the current password.</summary>
    public string? Password { get; set; }
}
