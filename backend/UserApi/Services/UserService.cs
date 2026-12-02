using UserApi.DTOs;
using UserApi.Models;
using UserApi.Repositories;

namespace UserApi.Services;

public class DuplicateUserException : Exception
{
    public DuplicateUserException() : base("Username or email already exists.") { }
}

public interface IUserService
{
    Task<List<UserDto>> GetAllAsync();
    Task<UserDto?> GetByIdAsync(int id);
    Task<UserDto> CreateAsync(CreateUserRequest request);
    Task<UserDto?> UpdateAsync(int id, UpdateUserRequest request);
    Task<bool> DeleteAsync(int id);
}

public class UserService : IUserService
{
    private readonly IUserRepository _repo;
    private readonly IPasswordHasher _hasher;

    public UserService(IUserRepository repo, IPasswordHasher hasher)
    {
        _repo = repo;
        _hasher = hasher;
    }

    public static UserDto ToDto(User u) => new(u.Id, u.Username, u.Email, u.FullName, u.CreatedAt);

    public async Task<List<UserDto>> GetAllAsync() =>
        (await _repo.GetAllAsync()).Select(ToDto).ToList();

    public async Task<UserDto?> GetByIdAsync(int id)
    {
        var user = await _repo.GetByIdAsync(id);
        return user is null ? null : ToDto(user);
    }

    public async Task<UserDto> CreateAsync(CreateUserRequest request)
    {
        if (await _repo.ExistsAsync(request.Username, request.Email))
            throw new DuplicateUserException();

        var user = new User
        {
            Username = request.Username.Trim(),
            Email = request.Email.Trim(),
            FullName = request.FullName.Trim(),
            PasswordHash = _hasher.Hash(request.Password),
            CreatedAt = DateTime.UtcNow,
        };
        return ToDto(await _repo.AddAsync(user));
    }

    public async Task<UserDto?> UpdateAsync(int id, UpdateUserRequest request)
    {
        var user = await _repo.GetByIdAsync(id);
        if (user is null) return null;

        if (await _repo.ExistsAsync(request.Username, request.Email, id))
            throw new DuplicateUserException();

        user.Username = request.Username.Trim();
        user.Email = request.Email.Trim();
        user.FullName = request.FullName.Trim();
        if (!string.IsNullOrWhiteSpace(request.Password))
            user.PasswordHash = _hasher.Hash(request.Password);

        await _repo.UpdateAsync(user);
        return ToDto(user);
    }

    public async Task<bool> DeleteAsync(int id)
    {
        var user = await _repo.GetByIdAsync(id);
        if (user is null) return false;
        await _repo.DeleteAsync(user);
        return true;
    }
}
