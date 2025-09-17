import { Button, Input, Modal, Select, Tag } from 'antd'
import axios from 'axios';
import React, { useEffect, useState } from 'react'

type Post = {
    id: number,
    title: string,
    image: string,
    date: string,
    status: boolean,
}
type PostAdd = {
    title: string,
    image: string,
    status: boolean
}

export default function ListPost() {
    // Modal thêm mới
    const [isModalOpen, setIsModalOpen] = useState(false);

    // Modal sửa
    const [isModalOpen1, setIsModalOpen1] = useState(false);
    const [editingPost, setEditingPost] = useState<Post | null>(null);

    const [posts, setPosts] = useState<Post[]>([]);
    const [namepost, setNamepost] = useState<string>("")
    const [urlanh, setUrlanh] = useState<string>("")

    // Tìm kiếm
    const [searchTerm, setSearchTerm] = useState<string>("");
    const [debouncedSearch, setDebouncedSearch] = useState<string>("");

    // Debounce cho searchTerm (delay 300ms)
    useEffect(() => {
        const timeout = setTimeout(() => {
            setDebouncedSearch(searchTerm);
        }, 300);
        return () => clearTimeout(timeout);
    }, [searchTerm]);

    // Lấy dữ liệu
    const fetchPost = async (): Promise<void> => {
        try {
            const response = await axios.get("http://localhost:8080/posts")
            setPosts(response.data)
        } catch (error) {
            console.log(" lỗi fetch")
        }
    }

    useEffect(() => {
        fetchPost()
    }, [])

    // ----- Xử lý thêm mới -----
    const handleOk = async () => {
        try {
            const post: PostAdd = {
                title: namepost,
                image: urlanh,
                status: false
            }
            const newPost: Post = (await axios.post("http://localhost:8080/posts", post)).data
            setPosts(prev => [...prev, newPost])
            setNamepost("");
            setUrlanh("");
            setIsModalOpen(false);
        } catch {
            console.log("lỗi thêm")
        }
    };
    const handleCancel = () => {
        setIsModalOpen(false);
    };

    // ----- Xử lý mở modal sửa -----
    const showModal1 = (post: Post) => {
        setEditingPost(post);
        setNamepost(post.title);
        setUrlanh(post.image);
        setIsModalOpen1(true);
    };
    const handleCancel1 = () => {
        setIsModalOpen1(false);
    };

    const handleUpdate = async (id: number) => {
        try {
            const updatedPost: PostAdd = {
                title: namepost,
                image: urlanh,
                status: false
            };
            const res = await axios.put(`http://localhost:8080/posts/${id}`, updatedPost);
            setPosts(prev => prev.map(p => p.id === id ? res.data : p));
            setIsModalOpen1(false);
        } catch {
            console.log("lỗi update");
        }
    };

    const handleDelete = async (id: number) => {
        try {
            await axios.delete(`http://localhost:8080/posts/${id}`);
            setPosts((prev) => prev.filter((p) => p.id !== id));
        } catch {
            console.log(" lỗi xoá ")
        }
    }

    const handleToggleStatus = async (post: Post) => {
        try {
            const updatedPost: PostAdd = {
                title: post.title,
                image: post.image,
                status: !post.status  // đảo ngược trạng thái
            };
            const res = await axios.put(`http://localhost:8080/posts/${post.id}`, updatedPost);
            setPosts(prev => prev.map(p => p.id === post.id ? res.data : p));
        } catch {
            console.log("lỗi chặn/mở");
        }
    };

    // Lọc bài viết theo searchTerm
    const filteredPosts = posts.filter((p) =>
        p.title.toLowerCase().includes(debouncedSearch.toLowerCase())
    );

    return (
        <div className="max-w-5xl mx-auto p-6">
            <div className="mb-4 flex items-center justify-between">
                <h1 className="text-xl font-semibold">Danh sách bài viết</h1>
                <Button type="primary" onClick={() => setIsModalOpen(true)}>
                    ADD POST
                </Button>
                {/* Modal thêm bài viết */}
                <Modal
                    title="Thêm bài viết"
                    open={isModalOpen}
                    onOk={handleOk}
                    onCancel={handleCancel}
                    okText="Lưu"
                    cancelText="Hủy"
                    closable
                >
                    <div className="w-[450] h-[550]">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Tên bài viết
                            </label>
                            <Input
                                placeholder="Nhập tên bài viết"
                                className="rounded-lg"
                                value={namepost}
                                onChange={(e) => setNamepost(e.target.value)}
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                URL hình ảnh
                            </label>
                            <Input
                                placeholder="https://example.com/image.jpg"
                                className="rounded-lg"
                                value={urlanh}
                                onChange={(e) => setUrlanh(e.target.value)}
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Mô tả
                            </label>
                            <Input.TextArea
                                rows={4}
                                placeholder="Nhập mô tả..."
                                className="[&_.ant-input]:rounded-lg"
                            />
                        </div>
                    </div>
                </Modal>
            </div>

            <div className="mb-4 flex justify gap-10">
                <Input
                    placeholder="Nhập từ khóa tìm kiếm"
                    className="w-72 rounded-xl"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
                <Select
                    placeholder="Lọc bài viết"
                    className="w-48"
                    options={[
                        { value: "", label: "Tất cả" },
                        { value: "true", label: "Đã xuất bản" },
                        { value: "false", label: "Chưa xuất bản" },
                    ]}
                />
            </div>

            <div className="bg-white rounded-xl shadow-sm ring-1 ring-gray-100 overflow-hidden">
                <table className="w-full border-separate border-spacing-0">
                    <thead>
                        <tr className="bg-gray-50 text-gray-600">
                            {["STT", "Tiêu đề", "Hình ảnh", "Ngày viết", "Trạng thái", "Chức năng"].map(
                                (th) => (
                                    <th
                                        key={th}
                                        className="text-left text-sm font-medium px-4 py-3 border-b border-gray-100"
                                    >
                                        {th}
                                    </th>
                                )
                            )}
                        </tr>
                    </thead>
                    <tbody>
                        {filteredPosts.map((p, idx) => (
                            <tr key={p.id} className="hover:bg-gray-50">
                                <td className="px-4 py-3 text-sm text-gray-700 border-b border-gray-100">
                                    {idx + 1}
                                </td>
                                <td className="px-4 py-3 text-sm text-gray-900 border-b border-gray-100">
                                    {p.title}
                                </td>
                                <td className="px-4 py-3 border-b border-gray-100">
                                    <img
                                        src={p.image}
                                        alt={p.title}
                                        className="h-10 w-10 rounded-full object-cover ring-1 ring-gray-200"
                                    />
                                </td>
                                <td className="px-4 py-3 text-sm text-gray-700 border-b border-gray-100">
                                    {new Date(p.date).toLocaleDateString("vi-VN")}
                                </td>
                                <td className="px-4 py-3 border-b border-gray-100">
                                    {p.status ? (
                                        <Tag color="green" className="rounded-full px-3 py-1">
                                            Đã xuất bản
                                        </Tag>
                                    ) : (
                                        <Tag color="red" className="rounded-full px-3 py-1">
                                            Chưa xuất bản
                                        </Tag>
                                    )}
                                </td>
                                <td className="px-4 py-3 border-b border-gray-100">
                                    <div className="flex items-center gap-2">
                                        <Button
                                            size="small"
                                            className="rounded-md"
                                            onClick={() => handleToggleStatus(p)}
                                        >
                                            {p.status ? "Chặn" : "Mở khóa"}
                                        </Button>
                                        <Button
                                            size="small"
                                            className="rounded-md"
                                            onClick={() => showModal1(p)}
                                        >
                                            Sửa
                                        </Button>
                                        <Button
                                            size="small"
                                            danger
                                            className="rounded-md"
                                            onClick={() => handleDelete(p.id)}
                                        >
                                            Xóa
                                        </Button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Modal sửa bài viết */}
            <Modal
                title="Sửa bài viết"
                open={isModalOpen1}
                onOk={() => editingPost && handleUpdate(editingPost.id)}
                onCancel={handleCancel1}
                okText="Cập nhật"
                cancelText="Hủy"
                closable
            >
                <div className="w-[450] h-[550]">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Tên bài viết
                        </label>
                        <Input
                            placeholder="Nhập tên bài viết"
                            className="rounded-lg"
                            value={namepost}
                            onChange={(e) => setNamepost(e.target.value)}
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            URL hình ảnh
                        </label>
                        <Input
                            placeholder="https://example.com/image.jpg"
                            className="rounded-lg"
                            value={urlanh}
                            onChange={(e) => setUrlanh(e.target.value)}
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Mô tả
                        </label>
                        <Input.TextArea
                            rows={4}
                            placeholder="Nhập mô tả..."
                            className="[&_.ant-input]:rounded-lg"
                        />
                    </div>
                </div>
            </Modal>
        </div>
    )
}
