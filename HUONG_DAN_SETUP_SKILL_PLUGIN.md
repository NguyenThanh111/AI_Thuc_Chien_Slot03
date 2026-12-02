# Hướng dẫn setup skill, plugin và MCP cho sinh viên

**Dùng với Antigravity IDE trên máy tính · Cập nhật 02/12/2026**

Hướng dẫn này không yêu cầu cài Antigravity CLI. Terminal tích hợp chỉ dùng để kiểm tra Node/Git hoặc tải mã nguồn plugin khi cần.

Tài liệu giúp bạn theo kịp phần cài đặt trên lớp. Chỉ có thao tác setup và kiểm tra kết nối; không có prompt làm bài, đáp án hoặc quy trình tự động hoàn thành project.

## 1. Cần cài những gì?

| Thành phần | Là gì? | Ai chuẩn bị? |
|---|---|---|
| Antigravity | Môi trường làm việc với AI và mã nguồn | Mỗi sinh viên |
| Superpowers | Plugin đóng gói các skill hỗ trợ quy trình phát triển | Mỗi máy dùng agent |
| GitHub MCP | Kết nối agent với repo, issues, PR và Projects | Mỗi máy cần dùng kết nối |
| Supabase MCP | Kết nối agent với backend Supabase; làm khi giảng viên yêu cầu | Mỗi máy cần dùng kết nối |
| Repo và GitHub Project | Mã nguồn và bảng công việc chung | Nhóm trưởng chuẩn bị, mời thành viên |
| Project Supabase | Backend chung của nhóm | Nhóm trưởng chuẩn bị, mời thành viên |

**Skill** hướng dẫn AI cách làm một loại việc. **Plugin** là gói có thể chứa nhiều skill. **MCP server** cung cấp công cụ làm việc với một dịch vụ. Chúng không thay thế nhau.

Cài plugin trên máy một người không tự cài cho các thành viên khác. Kết nối GitHub MCP cũng không tự tạo repo hay cấp quyền vào Project.

## 2. Kiểm tra máy trước khi cài

Mở đúng thư mục project của nhóm trong Antigravity. Mở Terminal và chạy từng lệnh:

```powershell
node -v
npm -v
git --version
```

Cả ba phải trả về phiên bản. Dùng Node.js theo phiên bản giảng viên đã thống nhất cho project. Nếu công cụ vừa cài chưa được nhận diện, đóng/mở lại terminal hoặc Antigravity.

Chuẩn bị tài khoản GitHub của riêng bạn, chấp nhận lời mời repo và Project của nhóm. Nếu nhóm dùng Supabase, chấp nhận lời mời Organization bằng đúng tài khoản của bạn. Không dùng chung mật khẩu tài khoản nhóm trưởng.

## 3. Cài Superpowers cho Antigravity IDE

### Giới thiệu

Superpowers cung cấp các skill như làm rõ ý tưởng, lập kế hoạch, kiểm chứng và tìm nguyên nhân lỗi. Gói này bổ sung hướng dẫn làm việc cho agent; không tự bổ sung chức năng vào website. Nguồn cài dùng trong lớp là repo [obra/superpowers](https://github.com/obra/superpowers).

### Cách A — tải bằng trình duyệt và đặt đúng thư mục

1. Mở đúng project của nhóm trong Antigravity IDE.
2. Mở [repo Superpowers](https://github.com/obra/superpowers) trong trình duyệt. Chọn **Code → Download ZIP**. Dùng phiên bản/commit giảng viên đã thống nhất nếu được cung cấp.
3. Giải nén. Trong thư mục gốc project, tạo `.agents`, rồi tạo `plugins` bên trong.
4. Đổi tên thư mục gốc đã giải nén thành `superpowers`, đặt vào `.agents/plugins/`.
5. Kiểm tra bên trong thư mục `superpowers` có cả `skills`, `.antigravity-plugin` và các tài nguyên gốc đi kèm. Không chỉ chép riêng thư mục `.antigravity-plugin`.
6. Mở lại project/IDE nếu cần, tạo phiên agent mới. Từ khung agent, mở **Customizations** để xem plugin và các skill được nhận.

Cấu trúc cần có:

```text
project-cua-nhom/
├── .agents/
│   └── plugins/
│       └── superpowers/
│           ├── .antigravity-plugin/
│           ├── skills/
│           ├── ... tài nguyên gốc của bộ plugin
│           └── README.md
├── src/
└── package.json
```

Không lồng thêm một lớp `superpowers-main` bên trong. Trong Windows Explorer, bật hiển thị mục ẩn nếu không thấy các thư mục bắt đầu bằng dấu chấm.

### Cách B — dùng Git trong terminal tích hợp IDE

Chỉ chọn một cách; không làm lại nếu cách A đã thành công. Trong terminal đang đứng ở thư mục gốc project:

```powershell
git clone https://github.com/obra/superpowers.git .agents/plugins/superpowers
```

Lệnh này tải bộ plugin bằng Git; không chạy Antigravity CLI và không cần lệnh `agy`. Nếu thư mục đích đã tồn tại, kiểm tra cách đã cài thay vì clone đè hoặc xóa thư mục.

Đây là một Git repository lồng bên trong project. Chưa commit cả thư mục này vào repo nhóm nếu chưa thống nhất cách phân phối với giảng viên; mỗi thành viên có thể tự cài cùng phiên bản. Không tự biến nó thành submodule hay sửa cấu hình Git để hết cảnh báo.

### Khi nào coi là setup xong?

- Trong Customizations của IDE, plugin/thành phần Superpowers được nhận.
- IDE nhận các skill của gói, đặc biệt `brainstorming`, `writing-plans`, `verification-before-completion`, `systematic-debugging`.
- Không có lỗi tải gói hoặc skill.

Antigravity IDE hỗ trợ plugin ở `.agents/plugins/` trong project, hoặc thư mục global `~/.gemini/config/plugins/`. Bài này dùng cách theo project để dễ kiểm tra. Nếu bản IDE của bạn chưa nhận cấu trúc này, ghi lại phiên bản và nhờ giảng viên đối chiếu trước khi đổi cách cài. Không mặc định VS Code Extensions và agent plugin là cùng một loại. [Hướng dẫn plugin cho IDE](https://antigravity.google/docs/plugins)

Không đặt repo plugin vào `src` hoặc các component React. Việc tải đủ file chưa chứng minh IDE đã nạp plugin: phải kiểm tra bằng Customizations.

## 4. Trường hợp giảng viên phát một skill dạng thư mục

Chỉ làm mục này khi được phát skill riêng. Với Superpowers, dùng cách cài plugin ở mục 3 để giữ tài nguyên và các skill liên quan.

Giữ nguyên thư mục skill, gồm `SKILL.md` và các tài nguyên đi kèm, đặt dưới `.agents/skills` ở thư mục gốc project:

```text
project-cua-nhom/
├── .agents/
│   └── skills/
│       └── ten-skill/
│           ├── SKILL.md
│           └── ... tài nguyên đi kèm nếu có
├── src/
└── package.json
```

Tránh lồng sai thành `.agents/skills/ten-skill/ten-skill/SKILL.md`. Không chỉ copy nội dung một file nếu skill còn tham chiếu scripts/references. Mở lại phiên agent và xem skill trong Customizations. [Tài liệu Agent Skills](https://antigravity.google/docs/skills)

## 5. Kết nối GitHub MCP

### Giới thiệu

GitHub MCP là công cụ để agent truy cập GitHub theo quyền tài khoản: repo, issues, PR và Projects. Khác với Git đã cài trong terminal. Việc kết nối không tự cho phép agent thay đổi tất cả tài nguyên.

### 5.1 Chuẩn bị tài khoản và quyền

1. Đăng nhập GitHub bằng tài khoản cá nhân dùng trong lớp.
2. Mở repo nhóm, chấp nhận lời mời cộng tác nếu có.
3. Mở URL GitHub Project do nhóm trưởng gửi. Nếu không thấy, nhờ nhóm trưởng mời tài khoản vào Project; lời mời repo chưa thay thế lời mời này.
4. Ghi lại owner/repo và URL Project để đối chiếu sau kết nối. Không ghi mật khẩu/token vào tài liệu nhóm.

### 5.2 Mở cấu hình trong IDE

1. Trong khung agent, bấm **… → MCP Servers**.
2. Nếu có GitHub trong MCP Store, xem nguồn, chọn **Install**, làm theo biểu mẫu của bản IDE đó. Nếu đã có kết nối hoạt động, không tạo thêm bản trùng.
3. Để thêm tùy chỉnh: **Manage MCP Servers → View raw config**.
4. Xem đường dẫn file IDE mở. Với token cá nhân, dùng cấu hình global ngoài repo; vị trí theo tài liệu hiện hành là `~/.gemini/config/mcp_config.json`. Trên Windows, `~` là thư mục người dùng của bạn. Nếu bản IDE mở một vị trí khác, dùng file IDE đang quản lý, không tự tạo thêm nhiều bản.
5. Sao lưu cấu hình hiện tại ở nơi riêng trước khi sửa. Nếu đã có `mcpServers`, thêm server vào bên trong object đó; không dán thêm một object gốc.

Nguồn menu và schema: [MCP trong Antigravity IDE](https://antigravity.google/docs/mcp).

### 5.3 Mẫu GitHub remote — đăng nhập trình duyệt nếu IDE hỗ trợ

Đây là cấu hình setup chỉ đọc. Nếu file đang trống, dùng toàn bộ mẫu; nếu có server khác, chỉ ghép mục `github`:

```json
{
  "mcpServers": {
    "github": {
      "serverUrl": "https://api.githubcopilot.com/mcp/",
      "headers": {
        "X-MCP-Toolsets": "repos,issues,pull_requests,projects",
        "X-MCP-Readonly": "true"
      }
    }
  }
}
```

1. Lưu bằng **Ctrl+S**, quay lại trang quản lý MCP.
2. Dùng nút tải lại/kết nối mà bản IDE cung cấp, hoặc mở lại IDE nếu cấu hình chưa được nạp.
3. Nếu có nút **Sign in/Authorize**, mở đăng nhập, kiểm tra tài khoản và quyền rồi hoàn tất trong trình duyệt.
4. Quay lại IDE, kiểm tra trạng thái và danh sách tools.

OAuth phụ thuộc khả năng của host, không được bảo đảm chỉ bằng URL. Nếu không có luồng đăng nhập hoặc còn 401, dùng PAT ở mục sau. Không xóa header chỉ đọc để chữa lỗi xác thực.

Endpoint và tên toolsets dựa trên [hướng dẫn GitHub remote MCP](https://github.com/github/github-mcp-server/blob/main/docs/remote-server.md).

### 5.4 Dùng Personal Access Token nếu IDE yêu cầu

**Chọn loại token theo tài nguyên thực tế**, không chọn toàn bộ quyền:

- GitHub khuyến nghị fine-grained khi tác vụ được hỗ trợ: chọn đúng Resource owner, chỉ repo cần dùng; cấp quyền đọc tương ứng cho code, Issues, Pull requests. Projects cần quyền riêng theo loại Project.
- Với **Project thuộc tài khoản cá nhân** hoặc repo mà bạn là outside collaborator, fine-grained hiện có giới hạn. Khi cần, dùng PAT classic theo hướng dẫn giảng viên. Token không cấp thêm quyền vượt quyền của tài khoản. [Các giới hạn PAT](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens)

Các bước cho PAT classic trong lớp dùng repo public và Project cá nhân:

1. GitHub → ảnh đại diện → **Settings → Developer settings**.
2. **Personal access tokens → Tokens (classic) → Generate new token (classic)**.
3. Đặt tên dễ nhận biết, ví dụ `Antigravity-lop-hoc`; chọn hạn dùng ngắn phù hợp khóa học.
4. Chọn `read:project` cho setup chỉ đọc Project. Chỉ khi bắt đầu bài cập nhật bảng theo hướng dẫn mới cần `project`.
5. Khi bài yêu cầu ghi issues/PR trên repo public, scope `public_repo` có thể cần; không chọn `repo` rộng chỉ vì làm với repo public. Repo private/Organization phải được giảng viên rà soát quyền riêng.
6. Tạo token, lưu riêng; không chụp màn hình hoặc gửi vào chat. PAT classic có phạm vi rộng trên các tài nguyên mà scope cho phép, không giới hạn một repo như fine-grained.
7. Thêm `Authorization` vào mục `headers` hiện có:

```json
{
  "mcpServers": {
    "github": {
      "serverUrl": "https://api.githubcopilot.com/mcp/",
      "headers": {
        "Authorization": "Bearer THAY_GITHUB_PAT_CA_NHAN",
        "X-MCP-Toolsets": "repos,issues,pull_requests,projects",
        "X-MCP-Readonly": "true"
      }
    }
  }
}
```

Thay duy nhất giá trị `THAY_GITHUB_PAT_CA_NHAN`, giữ `Bearer ` và dấu cách. Mẫu có placeholder chưa đăng nhập được. Chỉ nhập token vào cấu hình cá nhân ở máy mình. Nếu IDE có secret store, ưu tiên cách lưu bí mật theo phiên bản đó.

Lưu, nạp lại server và kiểm tra tools. Khi giảng viên cho thực hành ghi, mới bỏ header `X-MCP-Readonly` hoặc đặt `"false"`, đồng thời kiểm tra token và quyền người dùng đủ cho thao tác cần làm. Toolset, token và quyền tài khoản đều phải phù hợp; thay một header không tự cấp thêm quyền.

### Checklist kết nối

- [ ] Không còn lỗi authentication/connection.
- [ ] Đúng tài khoản có quyền với repo của nhóm.
- [ ] Có công cụ đọc repo/issues/PR theo cấu hình lớp.
- [ ] Có công cụ Projects nếu bài thực hành cần cập nhật board.
- [ ] Bạn mở được repo và Project trong trình duyệt bằng cùng tài khoản.

Tên tools Projects có thể có tiền tố; kiểm tra các nhóm đọc như `projects_get`/`projects_list`. Trong setup chỉ đọc, không thấy `projects_write` là bình thường. Việc thấy tên tool chưa xác nhận đã đọc được tài nguyên: khi giảng viên yêu cầu kiểm tra, chỉ duyệt một lượt đọc repo/Project, đối chiếu owner/URL và output; chưa tạo/sửa/xóa.

**Quyền repo và quyền Project là hai phần riêng.** Nếu đọc code được nhưng không thấy board, kiểm tra lời mời Project, quyền xác thực và toolset. Chưa có quyền thì nhờ người quản lý cấp đúng phạm vi, không bật toàn bộ quyền chỉ để hết lỗi.

Ở bước setup chỉ kiểm tra kết nối và công cụ; chưa tạo hàng loạt issues hay thay đổi bảng nhóm.

## 6. Kết nối Supabase MCP — khi giảng viên yêu cầu

### Giới thiệu

Supabase Cloud chạy backend; MCP giúp agent truy cập backend đó. Không cần cài Supabase local/Docker chỉ để dùng MCP remote. Kết nối này tách với Supabase SDK mà ứng dụng React sử dụng.

### 6.1 Lấy đúng Project Reference

1. Đăng nhập [Supabase Dashboard](https://supabase.com/dashboard).
2. Chấp nhận lời mời Organization của nhóm, mở project đã tạo. Không tạo thêm project để xử lý lỗi quyền.
3. Xem **Project Settings/General** để tìm Reference ID/Project ID, hoặc đọc phần ID trong URL Dashboard: `https://supabase.com/dashboard/project/<PROJECT_REF>`.
4. Ghi ID, đối chiếu tên nhóm và project. Đây không phải Organization ID, tên hiển thị hay API key.

### 6.2 Thêm Supabase remote trong IDE

1. Khung agent → **… → MCP Servers → Manage MCP Servers → View raw config**.
2. Thêm mục `supabase` vào `mcpServers`; giữ nguyên server GitHub đã có.
3. Dùng mẫu sau, thay `THAY_PROJECT_REF` bằng ID thật:

```json
{
  "mcpServers": {
    "supabase": {
      "serverUrl": "https://mcp.supabase.com/mcp?project_ref=THAY_PROJECT_REF&read_only=true&features=database,docs"
    }
  }
}
```

4. Lưu file, quay lại quản lý MCP và nạp lại/kết nối.
5. Nếu IDE hiện yêu cầu đăng nhập, hoàn thành trong trình duyệt với tài khoản đã được mời. Kiểm tra Organization và phạm vi trước khi đồng ý.
6. Quay lại IDE, xem trạng thái và tools. Nếu host không hỗ trợ luồng xác thực này, dùng mục 6.3.

Ý nghĩa URL: `project_ref` chỉ định project; `read_only=true` giữ truy vấn ở chế độ đọc; `features=database,docs` giới hạn nhóm công cụ. Danh sách project toàn tài khoản có thể không xuất hiện khi đã scope project; đó không nhất thiết là lỗi. [Cấu hình Supabase MCP](https://supabase.com/docs/guides/ai-tools/mcp)

### 6.3 PAT Supabase khi không dùng được đăng nhập trình duyệt

1. Trong Dashboard, mở phần tài khoản → **Access Tokens**; kiểm tra đang ở đúng tài khoản cá nhân.
2. Tạo **scoped token** với tên và hạn dùng phù hợp. Giới hạn đúng Organization/project khi biểu mẫu cho phép; không chọn toàn tài khoản mặc định.
3. Cho mục đích đọc bảng, tài liệu hiện hành liệt kê `Database (Read only)` cho `list_tables`. Chỉ chọn quyền cần cho những tools giảng viên yêu cầu. [Bảng quyền MCP theo token](https://supabase.com/docs/guides/platform/personal-access-tokens)
4. Lưu token riêng, thêm header như mẫu:

```json
{
  "mcpServers": {
    "supabase": {
      "serverUrl": "https://mcp.supabase.com/mcp?project_ref=THAY_PROJECT_REF&read_only=true&features=database,docs",
      "headers": {
        "Authorization": "Bearer THAY_SUPABASE_PAT_CA_NHAN"
      }
    }
  }
}
```

5. Thay cả hai placeholder, lưu và nạp lại server. Không dùng GitHub PAT, mật khẩu database, publishable/anon key hoặc service-role key thay cho Supabase PAT.
6. Nếu quyền chưa đủ, đối chiếu tool cụ thể với bảng quyền và nhờ giảng viên hỗ trợ; không chuyển sang classic token toàn quyền để chữa nhanh.

Giữ `read_only=true` trong setup kể cả khi token có quyền rộng hơn. Quyền token là giới hạn API quản trị; không coi một nhãn quyền token là thay thế chế độ đọc của kết nối. Chưa đổi quyền ghi hoặc chạy migration ở bước này.

### Checklist

- [ ] Đúng project của nhóm, không phải project cá nhân khác.
- [ ] Kết nối đã xác thực, tools xuất hiện.
- [ ] URL cấu hình có `read_only=true` trong giai đoạn setup.
- [ ] Không đưa token, mật khẩu database hoặc service-role key vào mã React.

Kiểm tra danh sách có nhóm đọc bảng/schema/tài liệu phù hợp, chẳng hạn `list_tables` và `search_docs` khi server cung cấp. Khi được giảng viên yêu cầu, duyệt một lượt đọc metadata và đối chiếu đúng project; không truy vấn dữ liệu cá nhân hoặc tạo bảng để thử kết nối. Project chưa có bảng có thể trả danh sách rỗng nhưng kết nối vẫn hợp lệ.

## 7. Lưu cấu hình ở đâu?

### Mẫu ghép hai server trong một file

Mẫu dưới dùng PAT cho GitHub và đăng nhập trình duyệt cho Supabase. Chỉ dùng sau khi đã đọc mục 5–6; không phải cấu hình đã có thông tin đăng nhập:

```json
{
  "mcpServers": {
    "github": {
      "serverUrl": "https://api.githubcopilot.com/mcp/",
      "headers": {
        "Authorization": "Bearer THAY_GITHUB_PAT_CA_NHAN",
        "X-MCP-Toolsets": "repos,issues,pull_requests,projects",
        "X-MCP-Readonly": "true"
      }
    },
    "supabase": {
      "serverUrl": "https://mcp.supabase.com/mcp?project_ref=THAY_PROJECT_REF&read_only=true&features=database,docs"
    }
  }
}
```

Nếu Supabase cần PAT, thêm header ở mục 6.3 vào mục `supabase`, không ghi đè header GitHub. Nếu GitHub OAuth đã dùng được, không cần header `Authorization` của GitHub PAT. Mỗi server dùng thông tin xác thực riêng.

### Kiểm tra trước khi lưu

- Một object gốc và một `mcpServers`; tên `github`/`supabase` không trùng.
- Dùng `serverUrl` trong mẫu Antigravity; không thêm `servers`/`inputs` từ mẫu VS Code.
- JSON không có comment `//` hoặc dấu phẩy cuối.
- Đã thay placeholder; URL chứa dấu `&` thật, không phải chuỗi HTML `&amp;`.
- Nếu đã có server khác, giữ nó trong `mcpServers`.
- Token thật chỉ có trong cấu hình cá nhân, không trong file hướng dẫn này.

Với MCP, ưu tiên mở cấu hình từ giao diện Antigravity để tránh sửa nhầm file. Cấu hình cá nhân có thông tin xác thực không được commit. Chỉ chia sẻ mẫu đã bỏ bí mật.

Nếu cấu hình đã có server, giữ lại mục cũ và thêm mục mới; không ghi đè toàn bộ. JSON phải hợp lệ, tên server không trùng. Tên khóa/config của host khác có thể khác Antigravity; không dán nguyên cấu hình từ video của công cụ khác.

Không đặt file cấu hình chứa token trong `src`, `public`, `.env` có thể bị công khai hoặc tài liệu bài nộp. Nếu lộ token, thu hồi và tạo lại, không chỉ xóa dòng chữ khỏi commit mới.

## 8. Lỗi thường gặp

| Hiện tượng | Kiểm tra và cách xử lý |
|---|---|
| Hướng dẫn khác yêu cầu `agy` | Bản này dùng Antigravity IDE, không cần CLI; thực hiện mục 3 |
| Plugin đã tải nhưng không thấy skill | Kiểm tra `.agents/plugins/superpowers/` có đúng gốc repo, manifest và thư mục skills; mở lại IDE, xem Customizations và phiên bản IDE |
| Skill chép tay không hiện | Kiểm tra đúng `.agents/skills/<tên>/SKILL.md`, file không bị thành `SKILL.md.txt` |
| MCP không kết nối | Kiểm tra Internet, URL, JSON và trạng thái đăng nhập; không tắt kiểm tra bảo mật để chữa lỗi |
| `401 Unauthorized` | Kiểm tra token đúng dịch vụ, còn hạn, placeholder đã thay, `Bearer ` có dấu cách; nếu OAuth, đăng nhập lại đúng tài khoản |
| `403 Forbidden` hoặc không thấy repo/Project | Kiểm tra lời mời, scope token, giới hạn token fine-grained và chính sách Organization; không mặc định là lỗi mạng |
| Tools xuất hiện nhưng lượt đọc báo không đủ quyền | Tool được server công bố chưa có nghĩa tài khoản có quyền đối với tài nguyên đó |
| Không thấy tools Projects | Kiểm tra `X-MCP-Toolsets` có `projects`, quyền và token; nạp lại tools sau đổi cấu hình |
| JSON báo lỗi hoặc server cũ biến mất | Kiểm tra dấu phẩy, object gốc; ghép các server thay vì ghi đè toàn bộ file |
| GitHub đọc repo được nhưng không thấy Project | Kiểm tra quyền Project và toolset riêng |
| Supabase đăng nhập được nhưng sai project | Kiểm tra account, lời mời Organization và `project_ref` |
| Kết nối Supabase nhưng không sửa được | `read_only=true` là chủ ý trong bước setup; chưa đổi quyền khi giảng viên chưa yêu cầu |
| Máy bạn có, máy thành viên khác không có | Plugin và kết nối là cài đặt từng máy; mỗi người kiểm tra riêng |

Khi báo lỗi, ghi bước đang làm, thông báo lỗi và phiên bản công cụ. Nếu gửi ảnh/log, che token, email riêng và thông tin nhạy cảm. Không gửi toàn bộ raw config có bí mật.

## 9. Tự kiểm tra trước khi quay lại theo bài

- [ ] Antigravity mở đúng project nhóm.
- [ ] Node, npm, Git trả về phiên bản.
- [ ] Customizations của IDE nhận Superpowers và các skill.
- [ ] GitHub MCP kết nối đúng tài khoản, repo và Project.
- [ ] Supabase MCP chỉ cài nếu giảng viên yêu cầu; đúng project và quyền.
- [ ] Không có token/mật khẩu trong mã nguồn hoặc file định commit.

Setup xong thì quay lại bước giảng viên đang hướng dẫn. Không cần cài thêm plugin/skill khác để đủ số lượng. Kết nối thành công chưa có nghĩa các chức năng ứng dụng đã được hoàn thành hoặc nghiệm thu.
