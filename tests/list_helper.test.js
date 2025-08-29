const {test, describe} = require('node:test')
const assert = require('node:assert')
const listHelper = require('../utils/list_helper')

test('dummy returns one', ()=>{
    const blogs = [];
    const result = listHelper.dummy(blogs)
    assert.strictEqual(result, 1)
})

describe('total likes', ()=>{
    test('of empty list is zero',()=>{
        const emptyList = []
        const result = listHelper.totalLikes(emptyList)
        assert.strictEqual(result, 0)
    })

    test('when list has only one blog, equals the likes of that',()=>{
        const listWithOneBlog =[
            {
    _id: "5a422a851b54a676234d17f7",
    title: "React patterns",
    author: "Michael Chan",
    url: "https://reactpatterns.com/",
    likes: 7,
    __v: 0
  }
        ]
        const result = listHelper.totalLikes(listWithOneBlog)
        assert.strictEqual(result, 7)
    })

    test('of a bigger list is calculated right', ()=>{
        const biggerList = [
            { likes: 5 },
            { likes: 10 },
            { likes: 2 }]
        const result = listHelper.totalLikes(biggerList)
        assert.strictEqual(result, 17)
    })
})

describe('favorite blog',()=>{
    const blogs = [
        { title: "A", author: "X", likes: 5 },
        { title: "B", author: "Y", likes: 12 },
        { title: "C", author: "Z", likes: 10 }
    ];

    test('find the blog with the most likes', ()=>{
        const result = listHelper.favoriteBlog(blogs)
        assert.deepStrictEqual(result, {
      title: "B",
      author: "Y",
      likes: 12
    })
    })

    test('of empty list is null',()=>{
        const result = listHelper.favoriteBlog([]);
        assert.strictEqual(result, null)
    })

})

describe('most blogs',()=>{
    const blogs = [
    { author: 'Robert C. Martin' },
    { author: 'Edsger W. Dijkstra' },
    { author: 'Robert C. Martin' },
    { author: 'Robert C. Martin' },
    { author: 'Edsger W. Dijkstra' },
    { author: 'Another Author' }
  ];
  test('find the author with the most blogs',()=>{
    const result = listHelper.mostBlogs(blogs);
    assert.deepStrictEqual(result, {author: "Robert C. Martin",
      blogs: 3})
  })
})

describe('most likes',()=>{
  const blogs = [
    { author: "Edsger W. Dijkstra", likes: 5 },
    { author: "Edsger W. Dijkstra", likes: 12 },
    { author: "Robert C. Martin", likes: 10 },
    { author: "Robert C. Martin", likes: 2 }
  ];
  
  test('find the author with the most total likes', ()=>{
    const result = listHelper.mostLikes(blogs)
    assert.deepStrictEqual(result, {
      author: "Edsger W. Dijkstra",
      likes: 17
    })
  })
})