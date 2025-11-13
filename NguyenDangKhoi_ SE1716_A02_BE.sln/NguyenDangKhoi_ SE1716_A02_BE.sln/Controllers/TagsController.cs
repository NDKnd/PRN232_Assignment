using BOs.DTOs;
using BOs.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.OData.Query;
using NguyenDangKhoi_SE1716_A02_BE.sln.Helpers;
using Service;

namespace ThangHN_SE1716_A02_BE.Controllers
{
    [ApiController]
    [Route("api/tags")]
    public class TagsController : ControllerBase
    {
        private readonly ITagService _tagService;
        public TagsController(ITagService tagService)
        {
            _tagService = tagService;
        }

        [HttpGet("odata")]
        [EnableQuery]
        [AllowAnonymous]
        public IActionResult GetOData()
        {
            var tags = _tagService.GetAllTags().AsQueryable();
            return Ok(tags);
        }

        [HttpGet]
        [Authorize]
        public IActionResult GetAllTags()
        {
            var tags = _tagService.GetAllTags();
            return ResponseHelper.Success(tags, "Tags retrieved successfully");
        }

        [HttpGet("{id}")]
        [Authorize]
        public IActionResult GetTagById(int id)
        {
            var tag = _tagService.GetTagById(id);
            if (tag == null)
                return ResponseHelper.NotFound("Tag not found");
            return ResponseHelper.Success(tag, "Tag retrieved successfully");
        }

        [HttpPost]
        [Authorize(Roles = "1,2")]
        public IActionResult CreateTag([FromBody] Tag tag)
        {
            _tagService.AddTag(tag);
            return ResponseHelper.Created(tag, "Tag created successfully");
        }

        [HttpPut("{id}")]
        [Authorize(Roles = "1,2")]
        public IActionResult UpdateTag(int id, [FromBody] Tag tag)
        {
            if (id != tag.TagId)
                return ResponseHelper.BadRequest("ID mismatch");

            var existing = _tagService.GetTagById(id);
            if (existing == null)
                return ResponseHelper.NotFound("Tag not found");

            _tagService.UpdateTag(tag);
            return ResponseHelper.Success(tag, "Tag updated successfully");
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "1,2")]
        public IActionResult DeleteTag(int id)
        {
            var existing = _tagService.GetTagById(id);
            if (existing == null)
                return ResponseHelper.NotFound("Tag not found");

            _tagService.DeleteTag(id);
            return ResponseHelper.Success(null, "Tag deleted successfully");
        }

        [HttpGet("search")]
        [Authorize]
        public IActionResult SearchTags(string? name)
        {
            var tags = _tagService.SearchTags(name);
            return ResponseHelper.Success(tags, "Tags searched successfully");
        }
    }
}
