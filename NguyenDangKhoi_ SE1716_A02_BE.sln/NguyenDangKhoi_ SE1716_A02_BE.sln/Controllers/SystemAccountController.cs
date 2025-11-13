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
    [Route("api/systemaccounts")]
    public class SystemAccountController : ControllerBase
    {
        private readonly ISystemAccountService _accountService;
        public SystemAccountController(ISystemAccountService AccountService)
        {
            _accountService = AccountService;
        }

        [HttpGet("odata")]
        [EnableQuery]
        [Authorize(Roles = "0")]
        public IActionResult GetOData()
        {
            var accounts = _accountService.GetAllSystemAccounts().AsQueryable();
            return Ok(accounts);
        }

        [HttpGet]
        [Authorize(Roles = "0")]
        public IActionResult GetAllSystemAccounts()
        {
            var accounts = _accountService.GetAllSystemAccounts();
            return ResponseHelper.Success(accounts, "System accounts retrieved successfully");
        }

        [HttpGet("{id}")]
        [Authorize(Roles = "0")]
        public IActionResult GetSystemAccountById(int id)
        {
            var account = _accountService.GetSystemAccountById(id);
            if (account == null)
                return ResponseHelper.NotFound("System account not found");
            return ResponseHelper.Success(account, "System account retrieved successfully");
        }

        [HttpPost]
        [Authorize(Roles = "0")]
        public IActionResult CreateSystemAccount([FromBody] SystemAccount account)
        {
            _accountService.AddSystemAccount(account);
            return ResponseHelper.Created(account, "System account created successfully");
        }

        [HttpPut("{id}")]
        [Authorize(Roles = "0")]
        public IActionResult UpdateSystemAccount(int id, [FromBody] SystemAccount account)
        {
            if (id != account.AccountId)
                return ResponseHelper.BadRequest("ID mismatch");

            var existing = _accountService.GetSystemAccountById(id);
            if (existing == null)
                return ResponseHelper.NotFound("System account not found");

            _accountService.UpdateSystemAccount(account);
            return ResponseHelper.Success(account, "System account updated successfully");
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "0")]
        public IActionResult DeleteSystemAccount(int id)
        {
            var existing = _accountService.GetSystemAccountById(id);
            if (existing == null)
                return ResponseHelper.NotFound("System account not found");

            if (!_accountService.CanDeleteSystemAccount(id))
                return ResponseHelper.BadRequest("Cannot delete system account that has created or updated news articles");

            _accountService.DeleteSystemAccount(id);
            return ResponseHelper.Success(null, "System account deleted successfully");
        }

        [HttpGet("search")]
        [Authorize(Roles = "0")]
        public IActionResult SearchSystemAccounts([FromQuery] string? name, [FromQuery] string? email)
        {
            var accounts = _accountService.SearchSystemAccounts(name, email);
            return ResponseHelper.Success(accounts, "System accounts searched successfully");
        }
    }
}
