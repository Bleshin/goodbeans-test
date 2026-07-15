using System.Data;
using Dapper;
using GoodBeans.API.Entities;

namespace GoodBeans.API.Repositories;

public class UserRepository(IDbConnection db)
{
    public Task<User?> GetByEmailAsync(string email) =>
        db.QuerySingleOrDefaultAsync<User>(
            "SELECT Id, Email, PasswordHash, Role FROM Users WHERE Email = @Email",
            new { Email = email });
}
