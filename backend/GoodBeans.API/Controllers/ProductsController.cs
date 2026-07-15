using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using GoodBeans.API.Entities;
using GoodBeans.API.Repositories;

namespace GoodBeans.API.Controllers;

[ApiController]
[Route("api/products")]
[Authorize]
public class ProductsController(ProductRepository products) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetAll() =>
        Ok(await products.GetAllAsync());

    [HttpGet("{id:int}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> GetById(int id)
    {
        var product = await products.GetByIdAsync(id);
        return product is null ? NotFound() : Ok(product);
    }

    [HttpPost]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Create(Product product)
    {
        if (product.Price <= 0)
            return BadRequest(new { message = "El precio debe ser mayor a cero." });

        var created = await products.CreateAsync(product);
        return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
    }

    [HttpPut("{id:int}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Update(int id, Product product)
    {
        if (product.Price <= 0)
            return BadRequest(new { message = "El precio debe ser mayor a cero." });

        product.Id = id;
        return await products.UpdateAsync(product) ? NoContent() : NotFound();
    }

    [HttpDelete("{id:int}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Delete(int id) =>
        await products.DeleteAsync(id) ? NoContent() : NotFound();
}
