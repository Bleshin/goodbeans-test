using System.Data;
using Dapper;
using GoodBeans.API.Entities;

namespace GoodBeans.API.Repositories;

public class ProductRepository(IDbConnection db)
{
    public Task<IEnumerable<Product>> GetAllAsync() =>
        db.QueryAsync<Product>(
            "SELECT Id, Name, Description, Price, Stock, ProductType FROM Products ORDER BY Id");

    public Task<Product?> GetByIdAsync(int id) =>
        db.QuerySingleOrDefaultAsync<Product>(
            "SELECT Id, Name, Description, Price, Stock, ProductType FROM Products WHERE Id = @Id",
            new { Id = id });

    public async Task<Product> CreateAsync(Product product)
    {
        const string sql = """
            INSERT INTO Products (Name, Description, Price, Stock, ProductType)
            OUTPUT INSERTED.Id
            VALUES (@Name, @Description, @Price, @Stock, @ProductType);
            """;

        product.Id = await db.ExecuteScalarAsync<int>(sql, product);
        return product;
    }

    public async Task<bool> UpdateAsync(Product product)
    {
        const string sql = """
            UPDATE Products
            SET Name = @Name, Description = @Description, Price = @Price,
                Stock = @Stock, ProductType = @ProductType
            WHERE Id = @Id;
            """;

        return await db.ExecuteAsync(sql, product) > 0;
    }

    public async Task<bool> DeleteAsync(int id) =>
        await db.ExecuteAsync("DELETE FROM Products WHERE Id = @Id", new { Id = id }) > 0;
}
