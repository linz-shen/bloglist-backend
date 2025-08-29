const dummy = (blogs)=>{
    return 1
}

const totalLikes = (blogs)=>{
    const reducer = (sum, item)=>{
        return sum + item.likes
    }

    return blogs.length === 0?0: blogs.reduce(reducer, 0)
}

const favoriteBlog = (blogs)=>{
    if(blogs.length===0){
        return null
    }

    const favorite = blogs.reduce((max,blog)=>{
        return blog.likes > max.likes? blog : max
    }, blogs[0])
    return {
        title: favorite.title,
        author: favorite.author,
        likes: favorite.likes
    }
}

const mostBlogs = (blogs)=>{
    if(blogs.length===0){
        return null
    }

    const authorCounts = blogs.reduce((counts,blog)=>{
        counts[blog.author] = (counts[blog.author] || 0) +1
        return counts
    },{})

    let topAuthor = ''
    let maxBlogs = 0

    for(const author in authorCounts){
        if(authorCounts[author]>maxBlogs){
            maxBlogs = authorCounts[author];
            topAuthor = author
        }
    }

    return {
        author: topAuthor,
        blogs: maxBlogs
    }
}

const mostLikes = (blogs)=>{
    if(blogs.length === 0){
        return null
    }

    const authorLikes = blogs.reduce((likes,blog)=>{
        likes[blog.author] = (likes[blog.author] || 0) + blog.likes
        return likes
    },{})

    let topAuthor = ''
    let maxLikes = 0

    for(const author in authorLikes){
        if(authorLikes[author]>maxLikes){
            maxLikes = authorLikes[author]
            topAuthor = author
        }
    }

    return {
        author: topAuthor,
        likes: maxLikes
    }
}

module.exports = {dummy, totalLikes, favoriteBlog, mostBlogs, mostLikes}